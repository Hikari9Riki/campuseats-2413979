import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase.js'
import { updateRecentItems } from '../features.js'

// Personal feature (matric last digit 9): live recently viewed items at recent/{uid}
export function subscribeToRecent(uid, onData, onError) {
  return onSnapshot(
    doc(db, 'recent', uid),
    (snap) => onData(snap.exists() ? (snap.data().items ?? []) : []),
    onError,
  )
}

export async function recordRecentItem(uid, item) {
  const ref = doc(db, 'recent', uid)
  const snap = await getDoc(ref)
  const prev = snap.exists() ? (snap.data().items ?? []) : []
  const entry = {
    id: item.id,
    name: item.name,
    price: item.price,
    category: item.category ?? '',
    vendorId: item.vendorId,
    vendorName: item.vendorName ?? '',
  }
  const items = updateRecentItems(prev, entry)
  await setDoc(ref, { items, updatedAt: serverTimestamp() })
}

export function clearRecentItems(uid) {
  return deleteDoc(doc(db, 'recent', uid))
}
