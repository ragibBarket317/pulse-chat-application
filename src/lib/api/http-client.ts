import axios, { AxiosError } from 'axios'
import { API_BASE_URL } from '@/constants'
import { useAuthStore } from '@/store/auth-store'

export class ApiError extends Error {
  statusCode?: number
  constructor(message: string, statusCode?: number) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
  }
}

export const httpClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15_000,
})

// Attach the bearer token to every outgoing request.
httpClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Normalize every failure into a single ApiError shape so UI code never has
// to branch on axios internals, and force a clean logout on 401s.
httpClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    if (!error.response) {
      return Promise.reject(
        new ApiError(
          "Can't reach the server. Check your connection and try again.",
        ),
      )
    }

    const status = error.response.status
    const serverMessage = error.response.data?.message

    if (status === 401) {
      useAuthStore.getState().logout()
    }

    return Promise.reject(
      new ApiError(serverMessage ?? defaultMessageFor(status), status),
    )
  },
)

function defaultMessageFor(status: number): string {
  switch (status) {
    case 400:
      return "That request wasn't valid. Double-check the details and try again."
    case 401:
      return 'Your session expired. Please log in again.'
    case 403:
      return "You don't have permission to do that."
    case 404:
      return "That couldn't be found — it may have been removed."
    case 429:
      return 'Too many requests. Wait a moment and try again.'
    default:
      return status >= 500
        ? 'Something went wrong on the server. Please try again.'
        : 'Something went wrong. Please try again.'
  }
}
