import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect

from services.llm_service import LLMService
from services.qdrant_client import QdrantService


def create_app() -> FastAPI:
    app = FastAPI(title="RAG LLM Connector API")
    app.state.qdrant_client = QdrantService()
    app.state.llm = LLMService()

    @app.on_event("startup")
    async def startup():
        app.state.qdrant_client.initialize()
        # app.state.qdrant_client.initialize_data()

    @app.get("/health")
    def health():
        return {"ok": True}

    @app.websocket("/ws")
    async def chat_ws(ws: WebSocket):
        await ws.accept()
        try:
            while True:
                data = await ws.receive_json()
                session_id = data.get("session_id") or ws.client.host
                user_msg = data["message"]
                use_rag = bool(data.get("use_rag", True))
                top_k = int(data.get("top_k", 1))
                # stream = bool(data.get("stream", False))
                stream = True

                ctx = ""
                sources = []
                if use_rag:
                    ctx = app.state.qdrant_client.search(user_msg, top_k=top_k)

                if not stream:
                    answer = app.state.llm.generate(
                        user_text=user_msg,
                        use_context=use_rag,
                        session_id=session_id,
                        contexts=[ctx, [], True],
                        vars_names=["FETCHED_SIMILAR_RESULTS", "PROS_LIST", "ALLOW_GENERAL_KNOWLEDGE"]
                    )
                    await ws.send_json({"type": "answer", "text": answer, "sources": sources})
                else:
                    async def on_token(token: str):
                        await ws.send_json({"type": "token", "text": token})

                    final = await app.state.llm.generate_stream(
                        user_text=user_msg,
                        session_id=session_id,
                        use_context=use_rag,
                        contexts=[ctx, [{'name': 'Roge', 'phone_number': '+972549302123'}], True],
                        vars_names=["FETCHED_SIMILAR_RESULTS", "PROS_LIST", "ALLOW_GENERAL_KNOWLEDGE"],
                        on_token=on_token,
                    )
                    await ws.send_json({"type": "done", "text": final, "sources": sources})

        except WebSocketDisconnect:
            pass

    return app

app = create_app()

if __name__ == "__main__":
    uvicorn.run("main:create_app", host="0.0.0.0", port=8000, reload=True, factory=True, log_level="info",
        access_log=True)
