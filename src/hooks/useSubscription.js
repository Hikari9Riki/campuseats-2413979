import { useEffect, useState } from 'react'

// One hook for any "subscribeTo…" service function. deps = the arguments it needs.
export function useSubscription(subscribe, deps, initial = null) {
  const depsKey = JSON.stringify(deps)
  const ready = !deps.some((d) => d == null)
  const [state, setState] = useState({
    key: null,
    hasData: false,
    data: undefined,
    error: null,
  })

  useEffect(() => {
    if (!ready) return // wait until e.g. user.uid exists
    const currentArgs = JSON.parse(depsKey)
    const unsubscribe = subscribe(
      ...currentArgs,
      (value) => setState({ key: depsKey, hasData: true, data: value, error: null }),
      (err) =>
        setState({
          key: depsKey,
          hasData: false,
          data: undefined,
          error: err.message,
        }),
    )
    return unsubscribe
  }, [subscribe, depsKey, ready])

  const matched = state.key === depsKey
  return {
    data: matched && state.hasData ? state.data : initial,
    loading: !ready || !matched,
    error: matched ? state.error : null,
  }
}
