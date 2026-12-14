# Reflection

## Week 6

### 1. From clicking "Place order" to seeing the new order on the Orders page
When I click **Place order** in `CheckoutForm.jsx`, `handleSubmit` calls `event.preventDefault()`, validates the name, mahallah, and pickup time with `validate(values)`, and passes the form details to `handlePlaceOrder(details)` in `CartPage.jsx`. `handlePlaceOrder` awaits `placeOrders(user, cart, details)` in `src/services/orders.js`, which groups the cart items by `vendorId` using a `Map` and uses `writeBatch(db)` to create one document per vendor in the `orders` collection with `status: 'Received'` and `createdAt: serverTimestamp()`. Once `batch.commit()` succeeds, `CartPage.jsx` calls `clearCart()` to empty `localStorage` and navigates to `/orders`. When `OrdersPage.jsx` mounts, it calls the `useMyOrders()` hook (`src/hooks/useMyOrders.js`), which runs `subscribeToMyOrders(user.uid, ...)` inside `useEffect` to attach a real-time `onSnapshot` listener filtered by `where('studentUid', '==', uid)`. Firestore pushes the matching order documents (including the newly committed ones) to the callback, which sorts them newest-first and updates state inside `useMyOrders`. I never call `setOrders` directly inside `CartPage`, `OrderActions`, or `OrdersPage` because Firestore is the single source of truth, and the `onSnapshot` listener automatically delivers every create, pickup-time update, status change, and cancellation to the UI.

### 2. Why `orders` is a top-level collection and why orders copy vendor/item fields
`orders` is a top-level collection instead of a subcollection under `vendors/{vendorId}` or `users/{uid}` because two different roles need to query the same order documents from different angles: a student queries all of their own orders across multiple stalls using `where('studentUid', '==', uid)`, while a vendor owner in Week 7 will query all incoming orders for their stall using `where('vendorId', '==', myVendorId)`. Keeping `orders` at the top level lets both queries stay simple and fast without needing collection-group queries across every vendor. Each order copies `vendorName` and each line item's `name` and `price` (denormalization) instead of storing only IDs for two reasons. First, the Orders page can render every order card from a single Firestore query instead of doing extra reads for every vendor and menu item document. Second, an order is a historical receipt: if a vendor later renames a dish, raises its price, or removes it from `vendors/{vendorId}/menu`, past orders must still display the exact item name and price the student paid at checkout.

### 3. Personal feature (Digit 9 — Recently viewed) in Firestore
My personal feature stores each signed-in user's last 5 viewed dishes in Firestore at the document path `recent/{uid}`. The document holds an `items` array (newest first, no duplicates, capped at 5 entries containing `id`, `name`, `price`, `category`, `vendorId`, and `vendorName`) plus an `updatedAt` field set with `serverTimestamp()`.

When I select View item, `recordRecentItem` moves that dish to the front, removes its previous occurrence, and keeps at most five entries. The home page subscribes with `useRecentItems`, so a signed-in session reads the saved list from Firestore after a reload. The live read in `src/services/recent.js` is:

```js
return onSnapshot(
  doc(db, 'recent', uid),
  (snap) => onData(snap.exists() ? (snap.data().items ?? []) : []),
  onError,
)
```

### Bug log (M2 Section 4.3 prep)
- **What happened & cause:** After moving vendors and menus from `public/api/vendors.json` into Firestore (`vendors/{vendorId}` + `vendors/{vendorId}/menu/{itemId}`), vendor documents returned by `useVendors()` no longer contain an inline `vendor.menu` array, and any leftover cart items saved in `localStorage` from Week 5 lacked a `vendorId` field (which causes Firestore `writeBatch().set()` to reject `undefined` values).
- **Fix:** Updated `HomePage.jsx` to render recently viewed items directly from the denormalized fields saved in `recent/{uid}` instead of calling `vendor.menu.find(...)`, and filtered legacy cart lines missing `item.vendorId` in `CartProvider.jsx` so checkout batch writes always have valid vendor IDs.

- **What happened & cause:** Sign-in succeeded, but CampusEats reported missing permissions when reading menus or running the seed page. The Firestore test rule had expired on 3 December 2026.
- **Fix:** Published scoped rules that allow menu reads, restrict seeding to the lab account, and limit order and Recently viewed access to the signed-in owner. Verified the seed, a TakaYoooo test order, and matching Recently viewed entries in the app and console.
