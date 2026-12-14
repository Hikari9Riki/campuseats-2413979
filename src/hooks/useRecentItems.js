import { useEffect, useState } from 'react'
import { useAuth } from './useAuth.js'
import { subscribeToRecent, clearRecentItems } from '../services/recent.js'

export function useRecentItems() {
  const { user } = useAuth()
  const uid = user?.uid ?? null
  const [state, setState] = useState({ uid: null, items: [], error: null })

  useEffect(() => {
    if (!uid) return
    const unsubscribe = subscribeToRecent(
      uid,
      (items) => setState({ uid, items, error: null }),
      (err) => setState({ uid, items: [], error: err.message }),
    )
    return unsubscribe
  }, [uid])

  const recentItems = uid && state.uid === uid ? state.items : []
  const error = uid && state.uid === uid ? state.error : null

  function clearRecent() {
    if (!uid) return
    return clearRecentItems(uid)
  }

  return { recentItems, error, clearRecent }
}
