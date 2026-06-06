from typing import Dict, Set
from fastapi import WebSocket
import json


class ConnectionManager:
    def __init__(self):
        # user_id -> WebSocket
        self.user_connections: Dict[str, WebSocket] = {}
        # room_id -> set of WebSockets (participants)
        self.room_connections: Dict[str, Set[WebSocket]] = {}
        # room_id -> host WebSocket
        self.host_connections: Dict[str, WebSocket] = {}

    async def connect_user(self, user_id: str, websocket: WebSocket):
        await websocket.accept()
        self.user_connections[user_id] = websocket

    async def connect_room(self, room_id: str, websocket: WebSocket):
        await websocket.accept()
        if room_id not in self.room_connections:
            self.room_connections[room_id] = set()
        self.room_connections[room_id].add(websocket)

    async def connect_host(self, room_id: str, websocket: WebSocket):
        await websocket.accept()
        self.host_connections[room_id] = websocket

    def disconnect_user(self, user_id: str):
        self.user_connections.pop(user_id, None)

    def disconnect_room(self, room_id: str, websocket: WebSocket):
        if room_id in self.room_connections:
            self.room_connections[room_id].discard(websocket)

    def disconnect_host(self, room_id: str):
        self.host_connections.pop(room_id, None)

    async def send_to_user(self, user_id: str, data: dict):
        ws = self.user_connections.get(user_id)
        if ws:
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                self.disconnect_user(user_id)

    async def broadcast_to_room(self, room_id: str, data: dict):
        connections = self.room_connections.get(room_id, set()).copy()
        dead = set()
        for ws in connections:
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                dead.add(ws)
        for ws in dead:
            self.room_connections[room_id].discard(ws)

    async def send_to_host(self, room_id: str, data: dict):
        ws = self.host_connections.get(room_id)
        if ws:
            try:
                await ws.send_text(json.dumps(data))
            except Exception:
                self.disconnect_host(room_id)


manager = ConnectionManager()
