import { useEffect, useState } from 'react'

export function useAsync(fn, deps) {
  const [state, set] = useState({ loading: true, data: null, error: null })
  useEffect(() => {
    let alive = true
    set((s) => ({ ...s, loading: true, error: null }))
    fn().then((data) => alive && set({ loading: false, data, error: null }))
        .catch((error) => alive && set({ loading: false, data: null, error }))
    return () => { alive = false }
  }, deps) // eslint-disable-line
  return state
}
