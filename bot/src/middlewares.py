from typing import Any, Awaitable, Callable

from aiogram import BaseMiddleware
from aiogram.types import CallbackQuery, Message, TelegramObject

from src.config import MAINTENANCE_MODE
from src.i18n import t


class MaintenanceModeMiddleware(BaseMiddleware):
    """Blocks every message/callback while APP_STATE=dev, replying with a
    "temporarily unavailable" notice instead of running the real handler —
    lets the app be taken offline without stopping the bot container.
    """

    async def __call__(
        self,
        handler: Callable[[TelegramObject, dict[str, Any]], Awaitable[Any]],
        event: TelegramObject,
        data: dict[str, Any],
    ) -> Any:
        if not MAINTENANCE_MODE:
            return await handler(event, data)

        text = t("app_maintenance", None)
        if isinstance(event, Message):
            await event.answer(text)
        elif isinstance(event, CallbackQuery):
            await event.answer(text, show_alert=True)
        return None
