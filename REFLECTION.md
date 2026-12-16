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

## Week 7

### 1. One rule from `firestore.rules` explained line by line
```
match /orders/{orderId} {
  allow read: if signedIn() && (resource.data.studentUid == request.auth.uid
    || resource.data.vendorOwnerUid == request.auth.uid || isAdmin());
  allow create: if signedIn()
    && request.resource.data.studentUid == request.auth.uid
    && request.resource.data.status == 'Received'
    && request.resource.data.vendorOwnerUid == vendorOwner(request.resource.data.vendorId);
  allow update: if signedIn()
    && resource.data.vendorOwnerUid == request.auth.uid
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status']);
  allow update: if signedIn()
    && resource.data.studentUid == request.auth.uid
    && resource.data.status == 'Received'
    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['pickupTime']);
  allow delete: if signedIn()
    && resource.data.studentUid == request.auth.uid
    && resource.data.status == 'Received';
}
```
The `allow read` rule only lets a signed-in user read an order if their `uid` matches `studentUid`, matches `vendorOwnerUid`, or their profile has `role == 'admin'`; every guest or other student is denied. The `allow create` rule forces new orders to be attributed to the caller (`studentUid == request.auth.uid`), start in `'Received'` status, and carry the real shop owner's `vendorOwnerUid` looked up from `vendors/{vendorId}` via `vendorOwner(...)` so a student cannot spoof another user or forge a completed status. The first `allow update` rule lets only the shop's `vendorOwnerUid` change the order, and `diff(resource.data).affectedKeys().hasOnly(['status'])` stops even the vendor from altering the price, items, or student details. The second `allow update` and `allow delete` rules let the student change only `pickupTime` or cancel the order, and the `resource.data.status == 'Received'` condition blocks both actions as soon as the stall moves the order to `Preparing`.

### 2. Who can read and who can write each collection

| Collection / Path | Who can read | Who can write |
| --- | --- | --- |
| `users/{uid}` | That user (`isUser(uid)`) or an admin (`isAdmin()`) | User can create their own doc only with `role == 'student'`; user can update own doc without changing `role`; only admin can change roles or delete |
| `vendors/{vendorId}` | Anyone if `approved == true`, plus admin or the vendor's `ownerUid` | Signed-in user can create an unapproved application (`ownerUid == request.auth.uid` and `approved == false`); owner can update non-approval/owner fields (like `isOpen`); admin can create, approve/update, or delete |
| `vendors/{vendorId}/menu/{itemId}` | Anyone (`if true`) | Only the shop's owner (`vendorOwner(vendorId) == request.auth.uid`) or an admin |
| `orders/{orderId}` | The student (`studentUid`), the shop owner (`vendorOwnerUid`), or an admin | Signed-in student can create own `Received` order; vendor owner can update only `status`; student can update only `pickupTime` or delete while `status == 'Received'` |
| `recent/{uid}` (Digit 9 feature) | Only that user (`isUser(uid)`) | Only that user (`isUser(uid)`) |

### 3. Why hiding vendor buttons in React is not enough
Hiding buttons in `Header.jsx` or wrapping `/dashboard` in `RoleRoute` only controls what the React UI draws inside the user's browser; it provides zero actual security. Because the Firebase web config and SDK are loaded on the client, any signed-in student can open browser DevTools (F12) or run a short script that calls `updateDoc(doc(db, 'vendors', '2413979-taka-yo', 'menu', '2413979-m1'), { price: 0.01 })` directly against Firestore without ever visiting `/dashboard`. What actually stops unauthorized reads and writes is `firestore.rules`, which Google's Firestore servers evaluate on every single database request using the verified `request.auth.uid` token and server-side document lookups like `vendorOwner(vendorId)` and `isAdmin()`. Even if a student bypasses every React component and calls the Firestore API directly, the server checks `vendorOwner(vendorId) == request.auth.uid`, sees that it is false, and rejects the request with `permission-denied`.

### Week 7 verification

I published the rules and confirmed that TakaYoooo's vendor dashboard showed its menu and an incoming order. The Week 6 sample order needed a `vendorOwnerUid` field so the Week 7 vendor query could find it. I added the matching UID and verified that marking the order Preparing appeared in My Orders. The Firestore Rules Playground allowed the order owner's read, denied a different account's read of that order, and denied that account access to the owner's Recently viewed document.

## Week 8

### 1. Tests and the bugs they would catch

The checkout tests check a complete order and confirm that all three missing fields are reported together. They check the opening and closing boundaries as well as times just before opening and after closing, so an accidental change to the allowed time range will fail a test. The menu card tests check the price format, confirm the Add to cart button passes the selected dish, and check that a sold-out dish cannot be ordered using that button. The protected route tests use a mock session to catch both a guest getting through to My Orders and a signed-in user being redirected away from it. The Recently Viewed tests catch duplicates, incorrect ordering, losing the updated dish details, or showing more than five entries. The 07:00 test failed as expected when I changed the opening time to 09:00 in a disposable copy.

### 2. Deployment and deep links

I set Firebase Hosting to publish the Vite build from `dist` and serve `index.html` on direct visits to client-side routes. My first deployment failed because the saved Firebase CLI login had expired, so I ran `firebase login --reauth` and approved the Google sign-in. The CLI also needed write access to its config directory to complete the release. I rebuilt the app and deployed Hosting and the Firestore rules to https://campuseats-2413979.web.app. I requested the home page, `/orders`, and `/vendor/2413979-taka-yo` directly and verified that all three served the deployed app.

### 3. One decision I would change

I would plan the order ownership fields before migrating the Week 6 sample data. In Week 7 the vendor dashboard began querying by `vendorOwnerUid`, which the old sample order did not have. That meant an order could still appear on the student side while being absent from the vendor dashboard. I would add a migration and verify the same order from both accounts before relying on the new query. I would also include an explicit check that a vendor status change reaches the student's tracker.
