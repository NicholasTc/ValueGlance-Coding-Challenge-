import React from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import App from './App'
import './index.css'

const qc = new QueryClient({
  defaultOptions: {
    queries: {
      // ↓↓↓ #2 covers these ↓↓↓
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
      retry: 0,               // avoid retry bursts on 429
      staleTime: 5 * 60_000,  // 5 min; don’t “needlessly” refetch
      gcTime: 10 * 60_000,
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={qc}>
    <App />
  </QueryClientProvider>
)
