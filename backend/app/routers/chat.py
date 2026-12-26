import uuid

from fastapi import APIRouter, HTTPException
from google.genai import errors, types

from ..agent import start_chat
from ..db import get_json, set_json
from ..models import ChatMessage

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("/{slug}")
def chat(slug: str, data: ChatMessage) -> dict:
    slug_id = get_json(f"slug:{slug}")
    if slug_id is None:
        raise HTTPException(status_code=404, detail="Slug doesn't exist")

    business_id = slug_id["business_id"]
    chat_id = data.chat_id or uuid.uuid4().hex

    saved = get_json(f"biz:{business_id}:chat:{chat_id}")

    history = (
        [types.Content.model_validate(h) for h in saved["history"]]
        if saved is not None
        else []
    )

    chat = start_chat(business_id, history)
    try:
        reply = chat.send_message(data.message)
    except errors.APIError as e:
        raise HTTPException(
            status_code=503,
            detail=f"The assistant is busy, please try again in a moment. {e.detail}",
        )

    set_json(
        f"biz:{business_id}:chat:{chat_id}",
        {
            "history": [
                c.model_dump(mode="json", exclude_none=True) for c in chat.get_history()
            ]
        },
    )

    return {"chat_id": chat_id, "reply": reply.text}
