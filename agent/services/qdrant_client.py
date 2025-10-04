import logging
import os
from dataclasses import dataclass
from typing import Any, Dict, List, Optional
from uuid import uuid4

from langchain_huggingface import HuggingFaceEmbeddings
from qdrant_client import QdrantClient
from qdrant_client.http import models
from qdrant_client.http.models import Distance, PointStruct, VectorParams

from utils.init_db import InitDB

logger = logging.getLogger(__name__)


@dataclass
class CustomDocument:
    id: str
    vector: List[float]
    payload: Dict[str, Any]


class QdrantService:
    def __init__(
        self,
        collection_name: str = "documents",
        embedding_model: str = "Alibaba-NLP/gte-Qwen2-1.5B-instruct",
        url: Optional[str] = None
    ):
        self.collection_name = collection_name

        self.embeddings = HuggingFaceEmbeddings(
            model_name=embedding_model,
            encode_kwargs={"normalize_embeddings": True, "batch_size": 32},
            # model_kwargs={"device": "cuda"},  # enable if you have a CUDA torch
        )

        # Qdrant client
        self.url = url or os.getenv("QDRANT_URL", "http://localhost:6333")
        self.client = QdrantClient(url=self.url)

    def _embedding_dim(self) -> int:
        vec = self.embeddings.embed_query("ping")
        return len(vec)

    def initialize(self):
        dim = self._embedding_dim()
        try:
            collections = self.client.get_collections().collections or []
            names = [c.name for c in collections]
            if self.collection_name not in names:
                logger.info(f"Creating Qdrant collection '{self.collection_name}' (size={dim})")
                self.client.create_collection(
                    collection_name=self.collection_name,
                    vectors_config=VectorParams(size=dim, distance=Distance.COSINE),
                )
            else:
                logger.info(f"Qdrant collection '{self.collection_name}' already exists.")
        except Exception as e:
            logger.exception("Failed to initialize Qdrant: %s", e)
            raise

    def initialize_data(self):
        init_db = InitDB()
        payloads = init_db.seed_defaults()
        self.add_points(payloads)

    def _add_points_helper(self, items: List[CustomDocument]) -> List[str]:
        points = [PointStruct(id=i.id, vector=i.vector, payload=i.payload) for i in items]
        try:
            self.client.upsert(collection_name=self.collection_name, points=points)
            logger.info("Upserted %d custom points into '%s'.", len(points), self.collection_name)
            return [i.id for i in items]
        except Exception as e:
            logger.exception("Failed to upsert custom points: %s", e)
            raise

    def add_points(self, data: list[Any]):
        docs = []
        for d in data:
            payload = {"note": d}
            doc = CustomDocument(str(uuid4()), self.embed_texts([d])[0], payload)
            docs.append(doc)
        self._add_points_helper(docs)

    def search(
        self,
        query: str,
        top_k: int = 1,
        score_threshold: Optional[float] = None,
    ) -> List[Dict[str, Any]]:
        qvec = self.embeddings.embed_query(query)
        return self.search_by_vector(qvec, top_k=top_k, score_threshold=score_threshold)

    def search_by_vector(
        self,
        query_vector: List[float],
        top_k: int = 5,
        score_threshold: Optional[float] = None,
    ) -> List[Dict[str, Any]]:
        try:
            result = self.client.search(
                collection_name=self.collection_name,
                query_vector=query_vector,
                limit=top_k,
            )
            out: List[Dict[str, Any]] = []
            for point in result:
                dist = float(point.score)
                sim = max(0.0, min(1.0, 1.0 - dist))
                if score_threshold is not None and sim < score_threshold:
                    continue
                out.append(
                    {"payload": point.payload}
                )
            return out
        except Exception as e:
            logger.exception("Search failed: %s", e)
            raise

    # ---------- Maintenance ----------

    def delete_points(self, ids: List[str]) -> None:
        try:
            self.client.delete(
                collection_name=self.collection_name,
                points_selector=models.PointIdsList(points=ids),
            )
            logger.info("Deleted %d points from '%s'.", len(ids), self.collection_name)
        except Exception as e:
            logger.exception("Delete failed: %s", e)
            raise

    def clear_collection(self) -> None:
        """Drop and recreate with the same vector size."""
        try:
            info = self.client.get_collection(self.collection_name)
            size = info.config.params.vectors.size
        except Exception:
            size = self._embedding_dim()

        try:
            self.client.delete_collection(self.collection_name)
        except Exception:
            pass

        self.client.create_collection(
            collection_name=self.collection_name,
            vectors_config=VectorParams(size=size, distance=Distance.COSINE),
        )
        logger.info("Cleared collection '%s' (size=%d).", self.collection_name, size)

    # ---------- Utilities ----------

    def embed_query(self, query: str) -> List[float]:
        return self.embeddings.embed_query(query)

    def embed_texts(self, texts: List[str]) -> List[List[float]]:
        return self.embeddings.embed_documents(texts)
