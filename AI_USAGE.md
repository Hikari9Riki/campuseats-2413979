# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## Week 1
- Tool(s): None
- What I asked for: Built the initial CampusEats static vendor and menu layout from the Week 1 lab sheet.
- What I kept, changed or rejected, and why: Wrote the components directly following the starter CSS and my own vendor data (TakaYoooo, `2413979`).
- One thing the AI got wrong and how I fixed it: N/A (did not use AI in Week 1).

## Week 2
- Tool(s): None
- What I asked for: Added interactive vendor selection state and the initial personal feature (matric last digit 9: Recently viewed items).
- What I kept, changed or rejected, and why: Kept state in `App.jsx` and passed handlers via props.
- One thing the AI got wrong and how I fixed it: N/A (did not use AI in Week 2).

## Week 3
- Tool(s): LM Studio (Bionic coding agent)
- What I asked for: Modify the CampusEats project according to the W03 lab sheet —
  move vendors to `public/api/vendors.json`, fetch with loading/error/retry and an
  AbortController cleanup, build a lifted cart, a validated checkout form, view-state
  routing, and the "Recently viewed" personal feature (matric last digit 9).
- What I kept, changed or rejected, and why: Kept the agent's structure (Status,
  CartItem, CartPage, CheckoutForm) and filled the TODO validation rules; adjusted the
  checkout validation to also require a chosen pickup time and mahallah, and derived
  totals/counts with `reduce` instead of storing them.
- One thing the AI got wrong and how I fixed it: It initially left `onView` out of the
  menu cards, so "Recently viewed" never updated until I wired it through
  `MenuList` -> `MenuItemCard`.

## Week 4
### Gemini Coding Assistant
- What I asked for: Refactor CampusEats for Week 4 — extract custom hooks
  (`useLocalStorage`, `useVendors`, `useCart`), move cart and orders state into
  `CartContext`/`CartProvider`, set up multi-page routing with `react-router`
  (`Layout` + `Outlet`, `HomePage`, `VendorPage`, `CartPage`, `OrdersPage`,
  `NotFoundPage`), and update the matric digit 9 personal feature ("Recently viewed")
  so viewed items persist with `useLocalStorage` and appear on `HomePage` as links
  to their vendor page.
- What I kept, changed or rejected, and why: Kept the custom hooks, `CartProvider`,
  and route structure matching the lab sheet. Removed old cart prop drilling from
  `Header`, `MenuList`, and `CartPage` so they consume `useCart()` directly, and deleted
  the old `src/components/CartPage.jsx` after moving it to `src/pages/CartPage.jsx`.
- One thing the AI got wrong and how I fixed it: An older snippet suggested importing
  from `react-router-dom`, which is deprecated in modern React Router; I changed all
  router imports to come directly from `'react-router'` as specified in the lab sheet.

### DeepSeek (chat assistant)
- What I asked for: Review and expand `public/api/vendors.json` so every vendor has
  exactly 8 menu items, with the menu content themed to each vendor — TakaYoooo as a
  Japanese vendor, Kafe Mahallah Aminah as a regular student food vendor, Himar Jannah
  as a (fictional, donkey-themed) Arabic cuisine vendor, and Chinese Muslim Restaurant
  as a Chinese food vendor.
- What I kept, changed or rejected, and why: Kept all existing vendor ids, menu ids,
  locations, open hours and `isOpen` flags so nothing downstream (favourites, recently
  viewed, cart keys) broke. Replaced the off-theme items at TakaYoooo (removed
  `Ayam Goreng Berempah`, `Mee Goreng Mamak`, `Teh O Ais Limau`, `Roti Bom`,
  `Sagu Gula Melaka`, `TakaDrink`) with Japanese dishes/drinks/desserts, keeping
  `Karagee Hokage`, `TakaTakamen` and `Nasi Lemak Taka` as the `popular` flags. Added
  six new student-food items to Kafe Mahallah Aminah, five Arabic items to Himar Jannah
  (including `Shawarma Himar` and `Kunafa`), and five Chinese items to Chinese Muslim
  Restaurant. Preserved the existing `available: false` entries (`Himar Halib`,
  `Chinese Tea`).
- One thing the AI got wrong and how I fixed it: Its first pass only topped up the
  menus without removing the off-theme items at TakaYoooo, so it ended up with more
  than 8 items and a `Roti Bom` sitting next to `Karagee Hokage`. I rejected that
  version, asked for a themed rewrite instead of an append, and manually verified the
  final file has exactly 8 items per vendor with every `id` still unique and prefixed
  with its vendor id.

## Week 5: Firebase Setup and Authentication
- **Tool(s):** Gemini
- **What I asked for:** Set up Firebase Authentication in CampusEats following `W05_Lab_Sheet_v2.pdf` (`firebase.js`, `AuthContext`/`AuthProvider`, `useAuth`, `authErrors.js`, `LoginPage`, `RegisterPage`, `ProtectedRoute`, updated `App.jsx` and `Header.jsx`), update the matric last digit 9 personal feature ("Recently viewed") to save per user under `ce-recent-<uid>` and clear on logout, and audit the project before tagging `week-5`.
- **What I kept, changed or rejected, and why:** Kept the `.env.local` Firebase config, `AuthProvider` with `onAuthStateChanged` cleanup and `loading` state, friendly error mapping in `authErrors.js`, `LoginPage`/`RegisterPage` redirects, and `ProtectedRoute`. Unified the per-user `ce-recent-<uid>` state inside `CartProvider` (reading `useAuth()`) so both `HomePage` and `VendorPage` stay in sync, guests do not save items, and `handleLogout` in `Header.jsx` removes `ce-recent-<uid>` on sign-out. Also removed leftover unused `src/components/CartPage.jsx` and `.Rhistory`.
- **One thing the AI got wrong and how I fixed it:** An earlier AI edit mismatched `CartProvider` exports (calling `addItem` and `totalItems` instead of `addToCart` and `count`), renamed `.header` to a non-existent `.site-header` class (making nav links invisible white-on-white), split `recentlyViewed` between `CartProvider` (`campuseats-recently-viewed`) and `VendorPage` (`ce-recent-<uid>`), and used `setState` inside `useEffect` in `useLocalStorage` (risking stale-key overwrites and triggering ESLint `react-hooks/set-state-in-effect`). I restored the `.header` classes and `addToCart`/`count` wiring, unified `ce-recent-<uid>` in `CartProvider`, and updated `useLocalStorage` to derive the active key's stored value during render without calling `setState` in an effect.

## Week 6: Cloud Firestore CRUD and Real-Time Data
- **Tool(s):** Gemini
- **What I asked for:** Sync my Week 6 folder to my pushed `week-5` commit and implement Lab 6 (`W06_Lab_Sheet_v3.pdf` Parts B1–B7): export `db` in `src/firebase.js`, add the Firestore services layer (`src/services/vendors.js`, `src/services/orders.js`, `src/services/recent.js`), build `/seed` (`SeedPage.jsx`), switch vendors/menus/orders to live `onSnapshot` hooks (`useVendors`, `useVendor`, `useMyOrders`), implement `OrderStatus` and `OrderActions` (`updateDoc`/`deleteDoc` while `Received`), move my matric digit 9 personal feature ("Recently viewed") from `localStorage` to Firestore `recent/{uid}`, and prepare `REFLECTION.md` Week 6 answers.
- **What I kept, changed or rejected, and why:** Kept the services-layer separation so only `src/services/*.js` imports from `firebase/firestore`, kept `writeBatch` for both seeding and multi-vendor checkout, kept client-side sorting by `createdAt` in `subscribeToMyOrders` so no composite index is required, and added `clearCart()` in `CartProvider` while removing `orders` from `localStorage`. Added a guard in `CartProvider` to ignore any legacy Week 5 `localStorage` cart entries missing `vendorId` so Firestore batch writes do not fail on `undefined`.
- **One thing the AI got wrong and how I fixed it:** Calling `setLoading(true)` synchronously at the top of `useEffect` in `useVendors.js` (matching the lab sheet snippet) triggers ESLint's `react-hooks/set-state-in-effect` rule in `eslint-plugin-react-hooks` v7, and keeping the old Week 4 `vendor.menu.find(...)` lookup in `HomePage.jsx` would crash once `menu` moved into a Firestore subcollection (`vendors/{id}/menu`). I moved `setLoading(true)`/`setError(null)` into the `reload()` handler in `useVendors.js` and updated `HomePage.jsx` to read the item details directly from the live `recent/{uid}` document.

- **Codex follow-up:** Checked the lab sheet, diagnosed the expired Firestore test rule, and captured the three M2 figures after the scoped rules were approved. The first seed attempt used a production preview, which returned 404 because `/seed` is development-only. I switched to the development server and verified the menu seed, test order, and Recently viewed data against Firestore. Figure 3.1 places two genuine captures side by side.

## Week 7: Roles, Security Rules and Cloud Storage
- **Tool(s):** Gemini
- **What I asked for:** Copy my Week 6 project into `lab07/campseats W7` and implement Lab 7 (`W07_Lab_Sheet_v3.pdf` Parts B1–B7): Firestore user profiles and roles (`src/services/users.js`, updated `AuthProvider.jsx`), reusable `useSubscription` hook, `RoleRoute`, role-aware `Header`, vendor application (`BecomeVendorPage`) and admin batch approval (`AdminPage`), vendor dashboard (`DashboardPage`, `VendorOrders`, `MenuManager`) with optional menu photo links (`MenuItemCard`), complete `firestore.rules` (including Orders TODO 4–6 and my digit 9 `recent/{uid}` rule), and Week 7 M2 reflection answers.
- **What I kept, changed or rejected, and why:** Kept the exact `firestore.rules` helper structure and two separate `allow update` rules for orders (vendor `status`-only vs student `pickupTime`-only while `Received`), kept optional URL-only photos instead of Blaze-plan Cloud Storage, and kept `RoleRoute` strictly as a UI guard backed by server-side rules. In `placeOrders`, added a live `getDoc(doc(db, 'vendors', vendorId))` lookup for `vendorOwnerUid` (falling back to `line.item.vendorOwnerUid`) so stale `localStorage` cart items cannot fail TODO 4's `vendorOwnerUid == vendorOwner(vendorId)` rule, and added `step="0.01"` on the price input in `MenuManager.jsx` so decimal RM prices submit cleanly.
- **One thing the AI got wrong and how I fixed it:** The initial `useSubscription` draft followed the lab sheet's `setLoading(true)` inside `useEffect(..., deps)`, which fails `eslint-plugin-react-hooks` v7 (`react-hooks/set-state-in-effect` and non-literal `deps` in `exhaustive-deps`) and risks re-subscribing on every render when callers pass an inline `[]` literal as `initial`. I serialized `deps` into `depsKey`, tracked `{ key, hasData, data, error }` in state without synchronous `setState` in `useEffect`, and kept `[subscribe, depsKey, ready]` as a static dependency array so ESLint passes with zero errors and no re-subscription loops.

- **Codex follow-up:** Compared the Week 7 implementation with the lab sheet. The initial seed wrote `ownerUid: null` for every demo vendor, so rerunning it could remove an existing shop assignment. Updated seeding to preserve the existing owner and verified lint and the production build.
- **Live verification:** Codex helped publish the approved rules, configure the lab roles and TakaYoooo ownership, and capture the dashboard and three Rules Playground results. The legacy test order had no `vendorOwnerUid`, so I linked it to the approved vendor account before using it to verify the status flow.

## Week 8: Performance, testing and Firebase Hosting

- **Tool and request:** I asked Codex to continue CampusEats from Week 7 and implement the performance, testing, Hosting, and Recently Viewed requirements in Lab Sheet 08.
- **What I kept or changed:** I kept the existing cart cleanup, checkout wording, and development-only seed route. I used stable cart and menu callbacks, memoized the menu cards, and split the administrative routes into lazy chunks. I added focused Vitest tests for checkout, the menu card, the protected route, and Recently Viewed.
- **What AI got wrong:** The first deployment attempt relied on the cached Firebase CLI login. The CLI listed the account, but Firebase rejected its expired credentials when the deploy ran. I refreshed the login in Terminal. After allowing the CLI to write its config cache, Codex completed the Firebase release and verified that direct requests to the shop and orders routes returned the built app.
- **Verification:** The 14 tests passed, lint passed, and Vite emitted separate dashboard and admin chunks. The terminal screenshot records the test run.
