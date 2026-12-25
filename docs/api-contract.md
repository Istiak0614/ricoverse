# RICOVERSE API Contract

Base URL: `http://localhost:5000/api/v1` (dev) · `https://<render-app>.onrender.com/api/v1` (prod)

Every response uses one shape:

```json
{
  "success": true,
  "message": "Human readable message",
  "data": {},
  "meta": { "page": 1, "limit": 12, "total": 120, "totalPage": 10 }
}
```

Errors:

```json
{
  "success": false,
  "message": "Validation failed",
  "errorSources": [{ "path": "email", "message": "Invalid email" }]
}
```

Auth: send `Authorization: Bearer <accessToken>`. The refresh token lives in an httpOnly cookie.

---

## Health

### GET /health — public

Response `200`:

```json
{
  "success": true,
  "message": "RICOVERSE API is running",
  "data": { "status": "ok", "env": "development", "db": "connected", "uptime": 12.3 }
}
```

<!-- Backend: add every new endpoint below this line, module by module. -->

---

## Auth (WEB-3)

`PublicUser` (returned wherever a user appears; never includes the password). Every account has an
`email` **or** a `phone` (or both); `name` is optional and can be added later from the account page.

```json
{
  "_id": "673a1f...",
  "name": null,
  "email": "jawad@example.com",
  "phone": "01712345678",
  "role": "customer",
  "avatar": null,
  "createdAt": "2026-11-16T10:00:00.000Z"
}
```

Phones are always stored and returned as `01XXXXXXXXX`.

The refresh token is set as an **httpOnly cookie** named `refreshToken` (path `/api/v1/auth`, 7 days).
The client never reads it; it only has to send requests with `withCredentials: true`.
The access token (15 min) is returned in the body and kept **in memory** on the client.

### POST /auth/register — public (rate limited)

Request: one `identifier` (email **or** Bangladeshi mobile) + `password`.

```json
{ "identifier": "01712345678", "password": "Secret123" }
```

- `identifier`: an email (`jawad@example.com`), or a mobile in any common format: `01712345678`, `+8801712345678`, `8801712345678`, `01712-345678`
- `password`: 8–72 chars, at least one letter and one number
- Any `role` or `name` sent is ignored: new accounts are always `customer`

Response `201` (+ `Set-Cookie: refreshToken=...`):

```json
{ "success": true, "message": "Account created", "data": { "user": { "...PublicUser" }, "accessToken": "eyJ..." } }
```

Errors: `400` validation (`errorSources[].path` = `identifier` or `password`), `409` "An account with this email/phone number already exists", `429` too many attempts.

### POST /auth/login — public (rate limited)

Request: `{ "identifier": "jawad@example.com", "password": "Secret123" }` (email or phone, any format above)

Response `200` (+ cookie): same `data` shape as register, message `"Signed in"`.

Errors: `400` validation, `401` `"Incorrect email/phone or password"`, `403` account blocked, `429` too many attempts.

### POST /auth/refresh-token — cookie

No body. Uses the `refreshToken` cookie.

Response `200`: `{ "data": { "user": { "...PublicUser" }, "accessToken": "eyJ..." } }`

Errors: `401` no/invalid/expired cookie (the cookie is also cleared). The client calls this on app load to restore the session, and whenever a request returns 401.

### POST /auth/logout — public

Clears the cookie. Response `200`, `data: null`.

### GET /auth/me — customer, admin

Header `Authorization: Bearer <accessToken>`. Response `200`: `data` = `PublicUser`.

### Protecting other routes (for every future module)

```ts
router.get('/orders/my', auth(), OrderController.getMyOrders);              // any signed-in user
router.post('/products', auth(USER_ROLE.admin), ProductController.create);  // admin only
// req.user = { userId, role, iat, exp }
```

---

## Categories (WEB-4)

Categories are one level deep: three top-level categories (`women`, `men`, `kids`) and their clothing types (`women-dresses`, `men-shirts`, `kids-trousers`...). Type slugs carry the parent because slugs are unique; the name is just "Dresses". In `/products/filters` a name that appears under more than one parent is shown as "Women · Trousers".

```json
{ "_id": "674...", "name": "Dresses", "slug": "women-dresses", "description": null, "image": null,
  "parent": { "_id": "674...", "name": "Women", "slug": "women" },
  "sortOrder": 0, "isActive": true }
```

| Method | Path | Who | Notes |
| --- | --- | --- | --- |
| GET | `/categories` | public | All active categories, sorted |
| GET | `/categories/:slug` | public | One category + `children` |
| POST | `/categories` | admin | `{ name, description?, image?, parent?, sortOrder? }` → slug generated from name |
| PATCH | `/categories/:id` | admin | Any of the above. The slug never changes |
| DELETE | `/categories/:id` | admin | `409` if it still has products or sub-categories |

## Products (WEB-4)

`Product` (detail response). List responses leave out `description` and `variants`:

```json
{
  "_id": "674...",
  "title": "Chikankari Cotton Kurti",
  "slug": "chikankari-cotton-kurti",
  "description": "Fine cotton voile with hand-done chikankari...",
  "price": 9500,
  "discountPrice": 7600,
  "finalPrice": 7600,
  "category": { "_id": "674...", "name": "Kurtis & Three-piece", "slug": "women-kurtis" },
  "gender": "unisex",
  "material": "Full-grain leather",
  "tags": ["work"],
  "images": ["https://res.cloudinary.com/.../kurti-1.jpg"],
  "colors": [{ "name": "Tan", "hex": "#a8764a" }],
  "variants": [{ "sku": "CHIKANKARI-COTTON-KURTI-WHITE-M", "size": "M", "color": "White", "stock": 5 }],
  "totalStock": 5,
  "ratingAvg": 4.8,
  "ratingCount": 40,
  "soldCount": 64,
  "isFeatured": true,
  "isActive": true,
  "createdAt": "2026-11-01T10:00:00.000Z",
  "updatedAt": "2026-11-01T10:00:00.000Z"
}
```

- All prices are **whole taka** (integers). `finalPrice` = `discountPrice ?? price`, calculated by the server.
- `totalStock`, `finalPrice`, `soldCount`, `ratingAvg`, `ratingCount` are **read-only** (calculated or updated by orders and reviews).

### GET /products — public

Query string (all optional, combine freely):

| Param | Example | Meaning |
| --- | --- | --- |
| `search` | `linen` | Title, tags or material contains (case-insensitive) |
| `category` | `women` or `women-dresses,women-tops` | Category slug(s); a parent includes its sub-categories |
| `gender` | `men` | `women`, `men`, `kids`, `unisex` (unisex items appear for every gender) |
| `minPrice` / `maxPrice` | `2000` / `5000` | On `finalPrice` |
| `size` | `M` or `S,M` | Has a variant in any of these sizes |
| `color` | `ivory` or `ivory,ink` | Has any of these colours (case-insensitive) |
| `tag` | `eid` | Has this tag |
| `sale` | `true` | Discounted only |
| `inStock` | `true` | `totalStock > 0` |
| `featured` | `true` | Featured only |
| `sort` | `price_asc` | `newest` (default), `price_asc`, `price_desc`, `popular`, `rating` |
| `page` / `limit` | `2` / `12` | Pagination; `limit` max 48, default 12 |

Response `200`: `{ "data": [Product, ...], "meta": { "page": 1, "limit": 12, "total": 24, "totalPage": 2 } }`

Errors: `400` for an invalid value (e.g. `sort=foo`, `limit=1000`).

### Other product endpoints

| Method | Path | Who | Notes |
| --- | --- | --- | --- |
| GET | `/products/:slug` | public | Full product. `404` if missing or deleted |
| GET | `/products/:slug/related` | public | Up to 4 from the same category, best sellers first |
| POST | `/products` | admin | Body below → slug and missing SKUs generated |
| PATCH | `/products/:id` | admin | Any field from the body below. The slug never changes |
| DELETE | `/products/:id` | admin | Soft delete (`isActive: false`): hidden from the shop, kept for old orders |

Create body:

```json
{
  "title": "Washed Linen Overshirt",
  "description": "Garment-washed linen...",
  "price": 4250,
  "discountPrice": null,
  "category": "<category _id>",
  "gender": "men",
  "material": "Linen",
  "tags": ["linen"],
  "images": [],
  "colors": [{ "name": "Sand", "hex": "#d8c7ab" }],
  "variants": [{ "size": "M", "color": "Sand", "stock": 10 }],
  "isFeatured": false
}
```

Validation: `discountPrice` < `price`; every variant colour must be in `colors`; no duplicate size + colour; at most 8 images; prices are whole numbers.

## Uploads (WEB-4)

### POST /uploads/images — admin

`multipart/form-data` with up to **8** files in the field **`images`** (JPG, PNG, WebP or AVIF, max **5 MB** each).
Optional `?folder=categories` (default `products`).

Response `201`:

```json
{ "data": [{ "url": "https://res.cloudinary.com/<cloud>/image/upload/f_auto,q_auto/v1/ricoverse/products/abc.jpg",
             "publicId": "ricoverse/products/abc", "width": 1600, "height": 2000, "bytes": 182344 }] }
```

Put the `url`s into a product's `images` array (POST/PATCH `/products`).
Errors: `400` wrong type, too big, too many or wrong field; `401`/`403`; `503` if the server has no `CLOUDINARY_*` keys.

## Filters & search (WEB-5)

Lists accept several values separated by commas: `category=women-dresses,women-tops`, `size=S,M`, `color=ivory,ink`. Several values mean **any of** them. Max 20 values each.

### GET /products/filters — public

Takes the **same query string as `GET /products`** and returns the options for the filter sidebar, each with how many products it would show.
Each group ignores its own filter. With `size=M` selected you still get counts for S, L and so on, so the shopper can add them.

```json
{
  "data": {
    "categories": [{ "_id": "674...", "name": "Shirts", "slug": "shirts", "count": 3 }],
    "sizes": [{ "value": "S", "count": 13 }, { "value": "M", "count": 13 }],
    "colors": [{ "name": "Ivory", "hex": "#efe9dd", "count": 5 }],
    "price": { "min": 1440, "max": 12500 }
  }
}
```

Sizes come sorted the way shoppers expect: `XS S M L XL XXL`, then shoe sizes, then kids ages, with `One size` last.

### GET /products/suggestions?q=lin — public

For the live search box. `q` must be 2–100 characters.

```json
{
  "data": {
    "products": [{ "_id": "674...", "title": "Washed Linen Overshirt", "slug": "washed-linen-overshirt",
                   "price": 4250, "discountPrice": null, "finalPrice": 4250, "images": [],
                   "category": { "_id": "674...", "name": "Shirts", "slug": "shirts" } }],
    "categories": [{ "_id": "674...", "name": "Dresses", "slug": "women-dresses" }]
  }
}
```

Up to 6 products (best sellers first) and 4 categories.

## Cart (WEB-6)

The cart only stores **which variant and how many**. Every response is priced from the current product data, so sale prices and stock are always fresh. **Every cart endpoint returns the whole `Cart`**, so the client simply replaces its copy.

`Cart`:

```json
{
  "items": [
    {
      "productId": "674...",
      "sku": "THE-COLUMN-DRESS-IVORY-M",
      "title": "The Column Dress",
      "slug": "the-column-dress",
      "image": "https://res.cloudinary.com/.../dress-1.jpg",
      "category": "Dresses",
      "size": "M",
      "color": "Ivory",
      "colorHex": "#f3ede2",
      "unitPrice": 6800,
      "price": 8500,
      "quantity": 2,
      "requestedQuantity": 2,
      "stock": 7,
      "maxQuantity": 7,
      "lineTotal": 13600,
      "status": "ok"
    }
  ],
  "itemCount": 2,
  "subtotal": 13600,
  "hasIssues": false
}
```

| `status` | Meaning | Counted in totals |
|---|---|---|
| `ok` | Can be bought as is | yes |
| `reduced` | Fewer left than asked for; `quantity` is what's available, `requestedQuantity` what was asked | yes |
| `out_of_stock` | This size/colour sold out | no |
| `unavailable` | Product removed or size/colour no longer exists | no |

Limits: **10 per line** (`maxQuantity` = min(stock, 10)), **50 lines** per bag.

| Method & path | Access | Body | Notes |
|---|---|---|---|
| `GET /cart` | signed in | — | Empty cart if none yet |
| `POST /cart/items` | signed in | `{ productId, sku, quantity? = 1 }` | Adds to an existing line. 400 over 10 · 404 unknown item · 409 `"Only 2 left in Ivory / S"` or `"… is sold out"` |
| `PATCH /cart/items/:productId/:sku` | signed in | `{ quantity }` (1–10) | Sets the quantity. 404 if not in bag · 409 over stock |
| `DELETE /cart/items/:productId/:sku` | signed in | — | Removing a missing line is not an error |
| `DELETE /cart` | signed in | — | Empty the bag |
| `POST /cart/merge` | signed in | `{ items: [{ productId, sku, quantity }] }` | Call once after sign-in with the guest bag. Same variant → quantities added; capped at stock/10; invalid or sold-out items skipped |
| `POST /cart/quote` | **public** | `{ items: [{ productId, sku, quantity }] }` | Prices a guest bag (stored in the browser). Nothing is saved |

`sku` is case-insensitive. Line identity = `productId` + `sku` (SKUs are only unique within a product).

## Wishlist (WEB-6)

Add and remove are **idempotent** (saving twice keeps one copy, removing twice is fine) — safer than a toggle with double taps and optimistic updates.

| Method & path | Access | Response `data` |
|---|---|---|
| `GET /wishlist` | signed in | `{ products: ProductSummary[], productIds: string[] }` — newest saved first, hidden products left out |
| `GET /wishlist/ids` | signed in | `{ productIds: string[] }` — light call to fill the hearts on product cards |
| `PUT /wishlist/:productId` | signed in | `{ productIds }` · 404 if the product doesn't exist · 400 over 200 saved |
| `DELETE /wishlist/:productId` | signed in | `{ productIds }` |

## Addresses (WEB-7)

Saved delivery addresses, max **5** per customer. Exactly one is the default (the first one added automatically). Lists are returned **default first**.

`Address`: `{ _id, label: "Home"|"Office"|"Other", fullName, phone: "01XXXXXXXXX", district, area, addressLine, isDefault }`

`district` must be one of the 64 districts (`server/src/constants/bdDistricts.ts` = `client/src/lib/bdDistricts.ts`). Phone accepts any common format and is stored as `01XXXXXXXXX`.

| Method & path | Access | Body | Response `data` |
|---|---|---|---|
| `GET /users/me/addresses` | signed in | — | `Address[]` |
| `POST /users/me/addresses` | signed in | address fields (+ `isDefault?`) | `{ address, addresses }` · 400 when 5 already saved |
| `PATCH /users/me/addresses/:id` | signed in | any address fields | `Address[]` (only sent fields change) |
| `PATCH /users/me/addresses/:id/default` | signed in | — | `Address[]` |
| `DELETE /users/me/addresses/:id` | signed in | — | `Address[]` (if the default is removed, the next becomes default) |

## Orders (WEB-7)

### Delivery & payment rules

| Method | Inside Dhaka (district = Dhaka) | Outside Dhaka |
|---|---|---|
| Standard | ৳70, 1–2 days — **free from ৳3,000** | ৳130, 3–5 days |
| Express | ৳150, same or next day | not offered |

Payment: `cod` (cash on delivery) is on. `sslcommerz` (pay online) is listed but `enabled: false` until WEB-8.
All rules live in `server/src/modules/order/order.constant.ts`.

`GET /orders/checkout-options` (public) → `{ shippingMethods: [{ id, label, fee: {inside_dhaka?, outside_dhaka?}, eta: {...}, freeFrom?: {...} }], paymentMethods: [{ id, label, description, enabled }] }`

### Place an order — `POST /orders` (signed in)

```json
{
  "checkoutId": "8d0c6f2e-…",            // crypto.randomUUID(), one per checkout visit
  "addressId": "675…",                   // a saved address …
  "address": { "fullName": "…", "phone": "…", "district": "…", "area": "…", "addressLine": "…", "label": "Home" },  // … OR a new one
  "saveAddress": true,                   // save the new address (default true)
  "shippingMethod": "standard",          // standard | express
  "paymentMethod": "cod",                // cod | sslcommerz
  "note": "Call before coming",          // optional, max 300
  "expectedTotal": 3270                  // the total the customer saw
}
```

The server ignores prices from the browser. It takes the items from the customer's **saved cart**, prices them now, works out the delivery fee, and checks `expectedTotal`. Stock is held for all items or none, then the order is saved, the cart is emptied and a new address is saved.

| Result | Status | `code` |
|---|---|---|
| Order placed | **201** + `Order` | — |
| Same `checkoutId` again (double click / retry) | **200** + the same `Order` | — |
| Bag is empty | 400 | `CART_EMPTY` |
| A line is reduced / sold out / unavailable, or sold out while placing | 409 | `CART_CHANGED` → send the customer to review the bag |
| Server total ≠ `expectedTotal` | 409 | `TOTAL_CHANGED` → refresh the summary, ask to confirm again |
| Express outside Dhaka · online payment not yet on | 400 | — |

`Order`: `{ _id, orderNumber: "RV-261210-K7QF", items: [{ product, sku, title, slug, image, category, size, color, unitPrice, price, quantity, lineTotal }], shippingAddress, shippingZone, shippingMethod, subtotal, shippingFee, discount, total, paymentMethod, paymentStatus: "unpaid"|"pending"|"paid"|"failed"|"refunded", orderStatus: "pending"|"processing"|"shipped"|"delivered"|"cancelled", statusHistory: [{ status, note, at }], note, cancelReason, createdAt, updatedAt }`

### Customer's orders

| Method & path | Access | Notes |
|---|---|---|
| `GET /orders/my?page=1&limit=10` | signed in | Newest first. Items: `{ _id, orderNumber, total, orderStatus, paymentStatus, paymentMethod, createdAt, itemCount, preview: [{ title, image, category, productId }] }` + `meta` |
| `GET /orders/my/:orderNumber` | signed in | Full `Order`. Another customer's number → 404 |
| `PATCH /orders/my/:orderNumber/cancel` | signed in | Body `{ reason? }`. Only while `pending` and not paid; stock is given back. Cancelling twice is harmless. Otherwise 400 |

Errors can now carry a `code` field next to `message` (see the tables above).

## Payments — SSLCommerz (WEB-8)

Online payment is **on only when** `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASSWORD` are set (see `server/.env.example`). `GET /orders/checkout-options` then returns `sslcommerz` with `enabled: true`, plus `paymentTimeoutMinutes` (default 30).

### Flow

1. `POST /orders` with `paymentMethod: "sslcommerz"` → the order is created (`paymentStatus: "pending"`, stock held) **and** an SSLCommerz session is started. The response `data` is the `Order` plus:
   - `gatewayUrl` → send the browser there (`window.location.assign(gatewayUrl)`), or
   - `paymentError` → the gateway couldn't be reached; show the "payment didn't go through" page with a retry button.
2. The customer pays on SSLCommerz. SSLCommerz posts back to the API (`success` / `fail` / `cancel`). The API settles the payment and **redirects the browser (303)** to
   `{CLIENT_URL}/checkout/payment/:orderNumber?status=paid|failed|cancelled|pending`
3. SSLCommerz's server also calls `ipn` (needs a public `SERVER_URL` — not reachable on localhost; the success return settles it anyway).
4. Unpaid online orders are **cancelled automatically** after `PAYMENT_TIMEOUT_MINUTES` since the last payment attempt; SSLCommerz is asked one last time before cancelling. Stock goes back on sale.

An order becomes `paid` **only** when SSLCommerz's validation service confirms the `val_id` for this exact `tran_id`, in BDT, for the full amount. Posted form data is never trusted. A payment that arrives for an already-cancelled order is recorded with `needsReview: true` (refund needed, WEB-12 admin).

| Method & path | Access | Body | Result |
|---|---|---|---|
| `POST /payments/sslcommerz/init` | signed in | `{ orderNumber }` | `{ gatewayUrl, tranId }` — retry paying a pending/failed online order. 400 if COD, already paid or not pending · `TOO_MANY_ATTEMPTS` after 5 tries · 502 `GATEWAY_ERROR` |
| `PATCH /orders/my/:orderNumber/payment-method` | signed in | `{ paymentMethod: "cod" }` | `Order` — switch an unpaid online order to cash on delivery (stops the timeout) |
| `POST /payments/sslcommerz/success` · `/fail` · `/cancel` | SSLCommerz (browser) | SSLCommerz form | 303 redirect to the result page |
| `POST /payments/sslcommerz/ipn` | SSLCommerz (server) | SSLCommerz form | `{ success, outcome }` |

`tran_id` = `orderNumber-attempt`, e.g. `RV-261218-K7QF-1`, `-2` for a retry. Every attempt is a `Payment` document (status `initiated|paid|failed|cancelled|expired`, gateway events log).

### Local testing without an SSLCommerz account

```
cd server
npm run fake:sslcommerz      # fake gateway on http://localhost:5050
# server/.env:
SSLCOMMERZ_STORE_ID=fake
SSLCOMMERZ_STORE_PASSWORD=fake
SSLCOMMERZ_BASE_URL=http://localhost:5050
```

The fake payment page has buttons: Pay · Pay ৳1 less (must be rejected) · Fail · Cancel.

## Profile & password (WEB-9)

| Method & path | Access | Body | Notes |
|---|---|---|---|
| `GET /users/me` | signed in | — | `User` (same shape as `/auth/me`) |
| `PATCH /users/me` | signed in | `{ name?, email?, phone?, currentPassword? }` | Changing **email or phone** (sign-in details) needs `currentPassword` → 400 `PASSWORD_REQUIRED` / `WRONG_PASSWORD`; already used → 409 `EMAIL_TAKEN` / `PHONE_TAKEN`. `name: ""` clears the name |
| `PATCH /users/me/password` | signed in | `{ currentPassword, newPassword }` | Returns `{ user, accessToken }` and a new refresh cookie: this device stays signed in, **all other sessions are signed out**. Rate-limited like sign-in |

## Reviews (WEB-10)

Only **verified buyers** can review: the customer needs a **delivered** order containing the product. One review per customer per product. The product's `ratingAvg` / `ratingCount` are recalculated from visible reviews after every change. Public names are shortened ("Nadia R.").

`Review`: `{ _id, rating (1–5), title?, body, fit?: "small"|"true"|"large", authorName, createdAt, edited, verified: true, isMine }`

| Method & path | Access | Notes |
|---|---|---|
| `GET /reviews/product/:productId?page&limit=5&sort=newest\|highest\|lowest` | public (signed-in users get `isMine`) | `{ reviews, summary: { average, count, breakdown: { "5":n…"1":n }, fit: { small, true, large } } }` + `meta` |
| `GET /reviews/product/:productId/mine` | signed in | `{ canReview, reason: null\|"not_delivered"\|"already_reviewed", review }` |
| `POST /reviews` | signed in | `{ productId, rating, title?, body (10–1000), fit? }` → 201 · 403 `NOT_VERIFIED` · 409 `ALREADY_REVIEWED` |
| `PATCH /reviews/:id` · `DELETE /reviews/:id` | owner | Edit / delete your own review |

Hidden reviews (`isHidden`, set by admins in WEB-12) are kept but not shown or counted.

## Coupons (WEB-11)

A coupon takes money off the **item subtotal** (never delivery). Free delivery still counts from the subtotal **before** the discount. Usage limits count **non-cancelled orders**, so cancelling an order gives the use back.

`Coupon`: `{ code (UPPERCASE), description, type: "percent"|"fixed", value, minSubtotal, maxDiscount?, startsAt?, endsAt?, usageLimit?, perUserLimit (default 1), isActive }`

| Method & path | Access | Notes |
|---|---|---|
| `POST /coupons/apply` | signed in | `{ code }` → `{ code, description, discount, subtotal }` checked against the saved bag · 400 `COUPON_INVALID` with a friendly reason ("Add ৳500 more…", "This code has expired.") · max 20 tries / 15 min |
| `POST /orders` | signed in | new optional `couponCode`. The discount is re-checked when placing (one order at a time per code); `expectedTotal` must include it. `Order` gets `coupon: { code, discount }` |
| `GET /coupons` · `POST /coupons` · `PATCH /coupons/:id` · `DELETE /coupons/:id` | admin | Manage codes (screens in WEB-12). `GET` includes `usedCount`. Deleting a used code switches it off instead |

Starter codes: `npm run seed:coupons` → **WELCOME10** (10% off from ৳1,500, max ৳500, once per customer) and **RICO200** (৳200 off from ৳2,500, 3 times per customer).

## Admin (WEB-12)

Everything under `/admin` is **admins only**. Creating, editing and hiding products, categories and coupons use their existing admin routes (`POST/PATCH/DELETE /products`, `/categories`, `/coupons`, and `POST /uploads/images` for photos). These add lists, order handling and moderation.

| Method & path | Notes |
|---|---|
| `GET /admin/stats?days=7\|30\|90` | `{ revenue, orders, averageOrderValue, cancelled, daily: [{ date, revenue, orders }], bestSellers: [{ productId, title, quantity, revenue }], newCustomers, pipeline: { pending, processing, shipped }, lowStock: [{ productId, title, slug, image, sku, size, color, stock }], refundsNeeded }`. Cancelled orders are not counted. Days are in Bangladesh time |
| `GET /admin/orders?page&limit&search&status&paymentStatus&paymentMethod` | `search` = order number, customer name or phone. Rows: `{ orderNumber, total, orderStatus, paymentStatus, paymentMethod, shippingMethod, customer: { fullName, phone, district }, itemCount, coupon, createdAt }` + `meta` |
| `GET /admin/orders/:orderNumber` | Full order + `user` (name, email, phone) + `adminLog` + `payments` (every online attempt) |
| `PATCH /admin/orders/:orderNumber/status` | `{ status: "processing"\|"shipped"\|"delivered"\|"cancelled", note? }`. Allowed moves: pending → processing/cancelled · processing → shipped/cancelled · shipped → delivered. Otherwise 400 `BAD_TRANSITION`. Unpaid **online** orders can't be prepared (400 `NOT_PAID`). **Delivered + COD → automatically `paid`** (cash collected). Cancelling gives the stock back; a paid online order goes to "Refunds to do" |
| `PATCH /admin/orders/:orderNumber/payment` | `{ paymentStatus: "paid"\|"refunded", note? }`. `paid` only for unpaid COD orders; `refunded` only for paid orders (do the refund in the SSLCommerz merchant panel, then record it here) |
| `GET /admin/refunds` | Online payments that need a refund (`needsReview`) |
| `GET /admin/products?page&limit&search&category&status=active\|hidden\|all&lowStock=true` | Includes hidden products. Rows add `lowStockVariants` |
| `GET /admin/products/:id` | Full product for the editor (hidden too) |
| `GET /admin/categories` | All categories (hidden too) with `productCount` |
| `GET /admin/users?page&limit&search&role` | Customers with `orderCount`, `totalSpent`, `lastOrderAt` (non-cancelled orders) |
| `GET /admin/reviews?page&limit&hidden=true\|false` · `PATCH /admin/reviews/:id { isHidden }` | Moderation. Hiding or showing recalculates the product's stars |

Every admin change to an order is written to `order.adminLog` (`{ action, note, by, at }`), which customers never see.

## CR-3 — delete/archive, bulk, tracking, recently viewed, SEO

### Products (admin)

| Method | Path | What it does |
|---|---|---|
| GET | `/products/:id/delete-check` | `{ orderCount, willArchive, isArchived }` — what Delete will do |
| DELETE | `/products/:id` | Never ordered → deleted for good (also removed from carts, wishlists; reviews deleted). Ordered → archived. Answers `{ result: "deleted" \| "archived", title }` |
| POST | `/products/:id/restore` | Out of the archive, comes back **hidden** |
| PATCH | `/admin/products/bulk` | `{ ids: [...], action: "show" \| "hide" \| "archive" \| "restore" }` (max 100). Answers `{ action, matched, changed }`. "show" skips archived ones |
| GET | `/admin/products?status=archived` | Only archived. `status=all` (default) leaves archived out |

Archived products are hidden from the shop, can't be shown again with a plain edit (`409 ARCHIVED` — restore first), and keep their category (a category with archived products can't be deleted).

### Products (public)

`GET /products?slugs=a,b,c` — exact products by slug (max 20), used for "Recently viewed".

### Order tracking (public)

`POST /orders/track` `{ "orderNumber": "RV-261210-K7QF", "phone": "01712-345678" }` — any phone format.
Both must match the order's delivery phone, otherwise `404` "No order matches…". 15 tries per 15 minutes per IP.

```json
{ "orderNumber": "RV-261210-K7QF", "createdAt": "…", "orderStatus": "shipped",
  "paymentMethod": "cod", "paymentStatus": "pending", "shippingMethod": "standard", "shippingZone": "inside_dhaka",
  "statusHistory": [{ "status": "pending", "at": "…" }, { "status": "shipped", "at": "…", "note": "Pathao 12345" }],
  "items": [{ "title": "…", "image": "…", "size": "M", "color": "White", "quantity": 1, "lineTotal": 2900 }],
  "subtotal": 2900, "shippingFee": 60, "discount": 0, "total": 2960,
  "firstName": "Nadia", "district": "Dhaka" }
```

No address, email or full name is returned.

### SEO

| Path | Use |
|---|---|
| `GET /seo/sitemap.xml` | Home, shop sections, categories and every live product. The shop serves it as `/sitemap.xml` (rewrite added in WEB-13) |
| `GET /seo/share/product/:slug` | Small HTML page with Open Graph tags (photo, title with price, description, availability) for Facebook/WhatsApp link previews. Link-preview robots are sent here by the hosting (WEB-13); people are redirected to the real page |

Links use the first `CLIENT_URLS` entry as the site address — in production that must be the real shop URL.
