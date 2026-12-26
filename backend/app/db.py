import json
import threading

import kvlite
from fastapi import HTTPException

_store = kvlite.PersistentStore("agendai.db")
_lock = threading.Lock()


def get_json(key: str) -> dict | None:
    with _lock:
        raw = _store.get(key)

    if raw is None:
        return None

    return json.loads(raw)


def set_json(key: str, value: dict) -> None:
    with _lock:
        _store.set(key, json.dumps(value))


def next_business_id() -> int:
    with _lock:
        raw = _store.get("counter:biz")
        if raw is None:
            new_id = 1
            _store.set("counter:biz", str(new_id))
        else:
            new_id = int(raw) + 1
            _store.set("counter:biz", str(new_id))

        return new_id


def list_json(prefix: str) -> list[dict]:
    with _lock:
        keys = _store.keys_with_prefix(prefix)
        raw_values = [_store.get(key) for key in keys]

    result = [json.loads(raw) for raw in raw_values]
    return result

def require_business(business_id: int) -> dict:
    business_profile = get_json(f"biz:{business_id}:profile")
    if business_profile is None:
        raise HTTPException(status_code=404, detail="Business not found")
    
    return business_profile


def delete_key(key: str) -> bool:
    with _lock:
        return _store.remove(key)
       