import os
import uuid
import httpx
from fastapi import FastAPI
from pydantic import BaseModel

BOT_TOKEN = os.environ["TELEGRAM_BOT_TOKEN"]
ADMIN_CHAT_ID = os.environ["ADMIN_CHAT_ID"]  # Chat ID របស់អ្នក
BOOK_PATH = "private_books/book1.pdf"

app = FastAPI()
ORDERS = {}  # ក្នុងផលិតកម្ម គួរប្រើ SQLite/DB

class OrderIn(BaseModel):
    name: str
    phone: str
    book_title: str
    amount: float
    buyer_chat_id: str | None = None

@app.post("/api/orders")
async def create_order(order: OrderIn):
    order_id = str(uuid.uuid4())[:8]
    ORDERS[order_id] = {**order.model_dump(), "status": "pending"}

    text = (
        f"📚 កម្ម៉ង់ថ្មី #{order_id}\n"
        f"• សៀវភៅ: {order.book_title}\n"
        f"• តម្លៃ: ${order.amount:.2f}\n"
        f"• ឈ្មោះ: {order.name}\n"
        f"• ទូរស័ព្ទ: {order.phone}\n"
        f"រង់ចាំអតិថិជនផ្ញើវិក្កយបត្រ..."
    )
    reply_markup = {
        "inline_keyboard": [[
            {"text": "✅ អនុម័ត & ផ្ញើ PDF", "callback_data": f"approve:{order_id}"},
            {"text": "❌ បដិសេធ", "callback_data": f"reject:{order_id}"},
        ]]
    }
    async with httpx.AsyncClient(timeout=15) as client:
        await client.post(
            f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage",
            json={"chat_id": ADMIN_CHAT_ID, "text": text, "reply_markup": reply_markup},
        )
    return {"order_id": order_id, "status": "pending"}

@app.post("/api/telegram/webhook")
async def telegram_webhook(update: dict):
    cb = update.get("callback_query")
    if not cb:
        return {"ok": True}

    action, order_id = cb["data"].split(":", 1)
    order = ORDERS.get(order_id)
    if not order:
        return {"ok": True}

    async with httpx.AsyncClient(timeout=30) as client:
        if action == "approve":
            order["status"] = "paid"
            if order.get("buyer_chat_id"):
                with open(BOOK_PATH, "rb") as f:
                    await client.post(
                        f"https://api.telegram.org/bot{BOT_TOKEN}/sendDocument",
                        data={"chat_id": order["buyer_chat_id"], "caption": f"អរគុណ! នេះជាសៀវភៅ {order['book_title']}"},
                        files={"document": ("book.pdf", f, "application/pdf")},
                    )
            msg = f"✅ បានអនុម័ត #{order_id} (${order['amount']:.2f})"
        else:
            order["status"] = "rejected"
            msg = f"❌ បានបដិសេធ #{order_id}"

        await client.post(
            f"https://api.telegram.org/bot{BOT_TOKEN}/answerCallbackQuery",
            json={"callback_query_id": cb["id"], "text": msg},
        )
    return {"ok": True}