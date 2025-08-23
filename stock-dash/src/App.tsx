import { useQuery } from '@tanstack/react-query'
import { getEodRows } from './lib/polygon'

const DEFAULTS = ['AAPL','MSFT','GOOGL','AMZN','TSLA'] as const;

export default function App() {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['eod', DEFAULTS],
    queryFn: () => getEodRows([...DEFAULTS]),
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 0,
    staleTime: 5 * 60_000,
  })


  const rows = data ?? []

  return (
    <div className="mx-auto max-w-4xl p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-4xl font-extrabold">Stock Dashboard</h1>
        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className={`rounded px-4 py-2 text-white ${isFetching ? 'bg-neutral-700 opacity-60 cursor-not-allowed' : 'bg-neutral-800 hover:bg-neutral-700'}`}
        >
          {isFetching ? 'Refreshing…' : 'Refresh'}
        </button>

      </header>

      {error && (
        <div className="mb-4 rounded border border-red-300 bg-red-50 p-3 text-red-700">
          {(error as Error).message}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-10 animate-pulse rounded bg-gray-200" />
          ))}
        </div>
      ) : (
        <table className="w-full table-fixed overflow-hidden rounded-lg border border-gray-200">
          <thead className="bg-gray-50">
            <tr className="text-left">
              <th className="p-3 w-1/3">Symbol</th>
              <th className="p-3 w-1/3">Latest Close</th>
              <th className="p-3 w-1/3">Change % vs prev</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.symbol} className="border-t">
                <td className="p-3 font-medium">{r.symbol}</td>
                <td className="p-3">{r.price ?? '—'}</td>
                <td className={`p-3 ${r.changePct == null ? '' : r.changePct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {r.changePct == null ? '—' : r.changePct.toFixed(2) + '%'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <p className="mt-4 text-sm text-gray-400">
        * Data is end-of-day (previous trading day) from free Polygon endpoints. Prices aren’t real-time.
      </p>
    </div>
  )
}
