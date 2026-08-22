import { io, type Socket } from 'socket.io-client'
import { SOCKET_URL } from '@/constants'

let socket: Socket | null = null

/**
 * A single shared socket for the whole app, created lazily once we have a
 * token. Re-used across route changes instead of reconnecting per screen.
 */
export function getSocket(token: string): Socket {
  if (socket && socket.connected) return socket

  socket = io(SOCKET_URL, {
    auth: { token },
    transports: ['websocket'],
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 8000,
  })

  return socket
}

export function disconnectSocket() {
  socket?.disconnect()
  socket = null
}
