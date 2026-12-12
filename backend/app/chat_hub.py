"""Keeps track of open WebSockets, so a new message can be pushed to the people it concerns.

This works because the API runs as ONE process: every socket is in this one dictionary.
With several API servers, a user's socket could be on another server. They would then need to
pass messages to each other, for example through Redis pub/sub.
"""

from fastapi import WebSocket


class ChatHub:
    def __init__(self) -> None:
        # user id -> that user's open sockets. One per browser tab, so there can be several.
        self.sockets: dict[int, set[WebSocket]] = {}

    def add(self, user_id: int, socket: WebSocket) -> None:
        self.sockets.setdefault(user_id, set()).add(socket)

    def remove(self, user_id: int, socket: WebSocket) -> None:
        user_sockets = self.sockets.get(user_id, set())
        user_sockets.discard(socket)
        if not user_sockets:
            self.sockets.pop(user_id, None)  # forget users with no tabs open

    async def send(self, user_ids: list[int], data: dict) -> None:
        """Send `data` as JSON to every open tab of these users."""
        for user_id in user_ids:
            # A copy of the set, because remove() may change it while we loop.
            for socket in list(self.sockets.get(user_id, set())):
                try:
                    await socket.send_json(data)
                except Exception:
                    # The tab closed without saying goodbye. The browser reconnects and catches up.
                    self.remove(user_id, socket)


# The one hub for the whole server.
hub = ChatHub()
