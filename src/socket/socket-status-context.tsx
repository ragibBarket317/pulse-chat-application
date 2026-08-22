'use client'

import { createContext, useContext } from 'react'
import type { SocketStatus } from '@/socket/use-socket'

export const SocketStatusContext = createContext<SocketStatus>('connecting')

export function useSocketStatus() {
  return useContext(SocketStatusContext)
}
