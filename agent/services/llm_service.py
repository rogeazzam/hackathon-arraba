import logging
import os
import re
from collections import defaultdict, deque
from pathlib import Path
from string import Template
from typing import Optional, Dict, Any, Deque, Awaitable, Callable, List

from dotenv import load_dotenv
from langchain.schema import HumanMessage, SystemMessage
from langchain_core.callbacks import AsyncCallbackHandler
from langchain_core.messages import AIMessage
from langchain_openai import ChatOpenAI

load_dotenv()
api_key = os.getenv("OPENAI_API_KEY")

logger = logging.getLogger(__name__)

VALID_NAME = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")

chats_history = {}

class LLMService:
    def __init__(self, 
                 model_name: str = "x-ai/grok-4-fast:free",
                 base_url: str = "https://openrouter.ai/api/v1",
                 temperature: float = 0.0,
                 system_prompt_path: str = "helper_prompt.md",
                 history_max_turns: int = 12,):
        self.model_name = model_name
        self.base_url = base_url
        self.temperature = temperature
        self.system_prompt_path = system_prompt_path
        self.llm = ChatOpenAI(
            api_key=api_key,
            base_url=self.base_url,
            model=self.model_name,
            temperature=self.temperature,
        )

        self.system_prompt = self._load_system_prompt()

        self.history_max_turns = history_max_turns
        # session_id -> deque of past turns (Human/AI only), capped
        self._histories: Dict[str, Deque] = defaultdict(lambda: deque(maxlen=2 * history_max_turns))

    def _resolve_prompt_path(self) -> Optional[Path]:
        p = Path(self.system_prompt_path)
        if p.is_absolute() and p.exists():
            return p

        cwd_p = Path.cwd() / self.system_prompt_path
        if cwd_p.exists():
            return cwd_p

        return None

    def _load_system_prompt(self) -> str:
        p = self._resolve_prompt_path()
        if p is None:
            logger.warning(
                f"System prompt file '{self.system_prompt_path}' not found; using fallback."
            )
            raise
        try:
            text = p.read_text(encoding="utf-8").strip()
            if not text:
                logger.warning(f"System prompt file '{p}' is empty; using fallback.")
                raise
            logger.info(f"Loaded system prompt from '{p}'.")
            return text
        except Exception as e:
            logger.exception(f"Failed reading system prompt from '{p}': {e}")
            raise

    def _render_system_prompt(
            self,
            template_vars: Optional[Dict[str, Any]] = None,
            contexts: Optional[List[Any]] = None,
            vars_names: Optional[List[str]] = None,
    ) -> str:
        contexts = contexts or []
        vars_names = vars_names or []

        data = dict(template_vars or {})
        for var_name, context in zip(vars_names, contexts):
            key = var_name
            if not VALID_NAME.match(key):
                continue

            data.setdefault(key, context or "")

        tpl = Template(self.system_prompt)
        rendered = tpl.safe_substitute(**data)

        return rendered

    def generate(
            self,
            user_text: str,
            *,
            use_context: bool = False,
            session_id: str,
            contexts: Optional[List[Any]] = None,
            template_vars: Optional[dict] = None,
            vars_names: Optional[List[str]] = None
    ) -> str:
        sys_text = self._render_system_prompt(
            template_vars=template_vars,
            contexts=(contexts if use_context else ""),
            vars_names=vars_names,
        )

        history = self._histories[session_id]
        messages = [SystemMessage(content=sys_text)]
        messages.extend(list(history))
        messages.append(HumanMessage(content=user_text))

        resp = self.llm.invoke(
            messages,
            config={
            "tags": ["chat", "rag" if use_context else "no_rag"],
            "metadata": {"component": "LLMService.generate"}
           },
        )

        # Update history with this turn
        history.append(HumanMessage(content=user_text))
        history.append(AIMessage(content=resp.content))

        return resp.content

    # ----- Streaming Generate ---- #
    async def generate_stream(
        self,
        user_text: str,
        *,
        session_id: str,
        use_context: bool = False,
        contexts: Optional[List[Any]] = None,
        template_vars: Optional[dict] = None,
        vars_names: Optional[List[str]] = None,
        on_token: Optional[Callable[[str], Awaitable[None]]] = None,
    ) -> str:
        """
        Stream tokens for this turn. Calls on_token(token) for each token if provided.
        Returns the final full text and updates history (like generate()).
        """
        # 1) Render system prompt (inject context only if requested)
        sys_text = self._render_system_prompt(
            template_vars=template_vars,
            contexts=(contexts if use_context else ""),
            vars_names=vars_names,
        )

        # 2) Build messages: [System] + history + current Human
        history = self._histories[session_id]
        messages = [SystemMessage(content=sys_text)]
        messages.extend(list(history))
        messages.append(HumanMessage(content=user_text))

        # 3) Set up streaming LLM with optional token callback
        callbacks = []
        if on_token is not None:
            class _StreamCB(AsyncCallbackHandler):
                async def on_llm_new_token(self, token: str, **kwargs):
                    await on_token(token)
            callbacks = [_StreamCB()]

        stream_llm = ChatOpenAI(
            api_key=api_key,
            base_url=self.base_url,
            model=self.model_name,
            temperature=self.temperature,
            streaming=True,
            callbacks=callbacks,
        )

        # 4) Invoke (tokens delivered via callback), collect final content
        resp = await stream_llm.ainvoke(
            messages,
            config={
                "tags": ["chat", "rag" if use_context else "no_rag", "stream"],
                "metadata": {"component": "LLMService.generate_stream", "session_id": session_id},
            },
        )

        # 5) Update history with this turn (Human + AI)
        history.append(HumanMessage(content=user_text))
        history.append(AIMessage(content=resp.content))

        return resp.content