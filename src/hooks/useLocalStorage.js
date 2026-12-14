import { useCallback, useEffect, useState } from 'react'

function readStorage(key, initialValue) {
  if (!key) return initialValue
  try {
    const saved = window.localStorage.getItem(key)
    return saved !== null ? JSON.parse(saved) : initialValue
  } catch {
    return initialValue
  }
}

// Custom hook with the same [value, setValue] shape as useState,
// supporting dynamic per-user keys (null key = guest, never saved).
export function useLocalStorage(key, initialValue) {
  const [state, setState] = useState(() => ({
    key,
    value: readStorage(key, initialValue),
  }))

  const currentValue =
    state.key === key ? state.value : readStorage(key, initialValue)

  const setValue = useCallback(
    (updater) => {
      setState((prev) => {
        const base =
          prev.key === key ? prev.value : readStorage(key, initialValue)
        const nextValue = typeof updater === 'function' ? updater(base) : updater
        return { key, value: nextValue }
      })
    },
    [key, initialValue]
  )

  useEffect(() => {
    if (!key) return
    try {
      window.localStorage.setItem(key, JSON.stringify(currentValue))
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }, [key, currentValue])

  return [currentValue, setValue]
}
