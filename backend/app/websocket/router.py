from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from app.websocket.manager import manager
from app.core.security import decode_token

ws_router = APIRouter(tags=["websocket"])


@ws_router.websocket("/ws/user/{user_id}")
async def user_websocket(websocket: WebSocket, user_id: str, token: str = Query(...)):
    payload = decode_token(token)
    if not payload or payload.get("sub") != user_id:
        await websocket.close(code=4001)
        return

    await manager.connect_user(user_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            if data.get("event") == "focus_update":
                await manager.send_to_user(user_id, {
                    "event": "focus_update",
                    "data": data.get("data"),
                })
    except WebSocketDisconnect:
        manager.disconnect_user(user_id)


@ws_router.websocket("/ws/room/{room_id}")
async def room_websocket(websocket: WebSocket, room_id: str, token: str = Query(...)):
    payload = decode_token(token)
    if not payload:
        await websocket.close(code=4001)
        return

    user_id = payload.get("sub")
    await manager.connect_room(room_id, websocket)
    try:
        while True:
            data = await websocket.receive_json()
            if data.get("event") == "focus_update":
                # Forward to host
                await manager.send_to_host(room_id, {
                    "event": "participant_focus",
                    "userId": user_id,
                    "data": data.get("data"),
                })
    except WebSocketDisconnect:
        manager.disconnect_room(room_id, websocket)


@ws_router.websocket("/ws/host/{room_id}")
async def host_websocket(websocket: WebSocket, room_id: str, token: str = Query(...)):
    payload = decode_token(token)
    if not payload:
        await websocket.close(code=4001)
        return

    await manager.connect_host(room_id, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect_host(room_id)
