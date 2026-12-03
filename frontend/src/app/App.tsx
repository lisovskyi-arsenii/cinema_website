import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router'
import { ApiError } from '../api/httpClient'
import { AppRoutes } from './AppRoutes'

const MAX_RETRIES = 3

function shouldRetry(failureCount: number, error: Error) {
  const rejected = error instanceof ApiError && error.status >= 400 && error.status < 500
  return !rejected && failureCount < MAX_RETRIES
}

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, staleTime: 30_000, retry: shouldRetry } },
})

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
