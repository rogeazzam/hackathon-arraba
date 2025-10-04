import json
from typing import Any


def _stringify(val: Any) -> str:
    if val is None or isinstance(val, (str, int, float, bool)):
        return "" if val is None else str(val)
    try:
        return json.dumps(val, ensure_ascii=False)
    except Exception:
        return str(val)