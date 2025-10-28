package session

import io.ktor.server.websocket.WebSocketServerSession

class Connection (
    val session: WebSocketServerSession,
    val clientId: Long
)