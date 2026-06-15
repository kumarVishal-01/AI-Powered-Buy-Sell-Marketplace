# AI-Powered Marketplace Platform — Implementation Plan

## Overview

Transform the existing MERN marketplace (`BuyANDSell`) into a full-featured **AI-Powered Marketplace** by:
- Replacing Razorpay with a **mock payment workflow** + complete **Order Management System**
- Adding **5 AI features** powered by Google Gemini (free API tier)
- Building an **Admin Dashboard** for moderation
- Upgrading all UI/UX for a premium feel

> **AI Engine**: We'll use **Google Gemini 1.5 Flash** (free tier, no billing required) via the `@google/generative-ai` npm package for all AI features. This keeps the project cost-free and deployable.

---

## User Review Required

> [!IMPORTANT]
> **Google Gemini API Key Required**: All 5 AI features use the Gemini API. You'll need a free key from https://aistudio.google.com/app/apikey. Add it as `GEMINI_API_KEY` in `server/.env`. No billing needed for the free tier.

> [!WARNING]
> **Database**: The existing MongoDB Atlas connection (`short-url` database) will be reused. The new `Order` collection and updated `Product` schema will be added without breaking existing data.

> [!IMPORTANT]
> **Razorpay Removal**: The `razorpay` npm package and all Razorpay logic will be completely removed and replaced with mock payment. The `Payment` model will be replaced by a new `Order` model.

---

## Open Questions

> [!IMPORTANT]
> **Do you have a Gemini API key?** If not, I will include instructions to get one (free, takes 30 seconds). Reply "yes" if you have one, or "no" and I'll add setup instructions to the plan.

> [!NOTE]
> **Admin Account**: The admin dashboard requires a user with `role: "admin"`. I'll add a script to promote any user to admin via the terminal.

---

## Architecture Overview

```
BuyANDSell/
├── server/
│   ├── models/
│   │   ├── Product.js          [MODIFY] Add AI + fraud fields
│   │   ├── Order.js            [NEW]    Full order schema
│   │   └── User.js             (unchanged)
│   ├── services/
│   │   └── aiService.js        [NEW]    All Gemini AI calls
│   ├── controllers/
│   │   ├── products.js         [MODIFY] Add AI listing + fraud check
│   │   ├── orders.js           [NEW]    Full order management
│   │   ├── ai.js               [NEW]    AI endpoints (assistant, search)
│   │   └── admin.js            [NEW]    Admin dashboard APIs
│   ├── routes/
│   │   ├── products.js         [MODIFY] Add AI routes
│   │   ├── orders.js           [NEW]    Order routes
│   │   ├── ai.js               [NEW]    AI assistant + search routes
│   │   └── admin.js            [NEW]    Admin routes
│   ├── middleware/
│   │   └── auth.js             [MODIFY] Add admin role check
│   └── server.js               [MODIFY] Register new routes
│
└── client/src/
    ├── pages/
    │   ├── Home.jsx             [MODIFY] AI search bar + updated hero
    │   ├── CreateProduct.jsx    [MODIFY] AI generate + price recommendation
    │   ├── ProductDetails.jsx   [MODIFY] Mock Buy Now flow
    │   ├── MockPayment.jsx      [NEW]    Mock payment page
    │   ├── OrderConfirmed.jsx   [NEW]    Order confirmed page
    │   ├── Orders.jsx           [NEW]    Buyer's order history
    │   ├── AIAssistant.jsx      [NEW]    AI chat assistant page
    │   ├── AdminDashboard.jsx   [NEW]    Admin moderation panel
    │   └── SearchResults.jsx    [NEW]    AI search results page
    ├── components/
    │   ├── ProductCard.jsx      [MODIFY] Add AI badge + fraud badge
    │   ├── Navbar.jsx           [MODIFY] Add AI Assistant + Orders links
    │   ├── FraudWarning.jsx     [NEW]    Fraud warning modal
    │   └── PriceRecommendation.jsx [NEW] Price suggestion widget
    └── App.jsx                  [MODIFY] Add new routes
```

---

## Proposed Changes

### Phase 1 — Backend: Order System (Replace Payment)

#### [MODIFY] [Product.js](file:///c:/Users/HP/Desktop/BuyANDSell/server/models/Product.js)
Add AI and fraud analysis fields to the product schema:
```js
aiGenerated: Boolean,
aiTitle: String,
aiDescription: String,
aiTags: [String],
fraudScore: { type: Number, default: 0 },
fraudLevel: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
fraudReasons: [String],
suggestedPriceMin: Number,
suggestedPriceMax: Number,
suggestedPriceReasoning: String
```

#### [NEW] [Order.js](file:///c:/Users/HP/Desktop/BuyANDSell/server/models/Order.js)
New order schema replacing the Razorpay-coupled Payment model:
```js
buyerId, sellerId, productId, amount, currency,
status: enum['pending','confirmed','cancelled','completed'],
paymentStatus: enum['pending','paid','failed'],
transactionId: String,   // fake UUID generated on payment
createdAt, updatedAt
```

#### [NEW] [aiService.js](file:///c:/Users/HP/Desktop/BuyANDSell/server/services/aiService.js)
Central service with 5 Gemini-powered functions:
- `generateListing(condition, notes)` → title, description, category, tags
- `recommendPrice(category, brand, age, condition)` → min, max, confidence, reasoning
- `detectFraud(title, description, price, category)` → score, level, reasons
- `runAssistant(query, products)` → filtered product recommendations
- `extractSearchFilters(query)` → structured filters from natural language

#### [NEW] [orders.js](file:///c:/Users/HP/Desktop/BuyANDSell/server/controllers/orders.js) + routes
CRUD for orders with mock payment:
- `POST /api/orders/create` — create order (status: pending)
- `POST /api/orders/:id/pay` — simulate payment, generate fake `txn_XXXXX` ID
- `GET /api/orders/my-orders` — buyer's order history
- `GET /api/orders/seller-orders` — seller's incoming orders
- `PUT /api/orders/:id/status` — seller updates order status

#### [NEW] [ai.js](file:///c:/Users/HP/Desktop/BuyANDSell/server/controllers/ai.js) + routes
- `POST /api/ai/generate-listing` — generate listing from condition + notes
- `POST /api/ai/recommend-price` — price suggestion
- `POST /api/ai/assistant` — chat with AI about products
- `POST /api/ai/search` — natural language search filter extraction

#### [MODIFY] [products.js controller](file:///c:/Users/HP/Desktop/BuyANDSell/server/controllers/products.js)
- `createProduct`: After save, run `detectFraud()` and store results in product
- `getProducts`: Support `brand`, `maxPrice`, `tags` as query filters (for AI search)

#### [NEW] [admin.js](file:///c:/Users/HP/Desktop/BuyANDSell/server/controllers/admin.js) + routes
- `GET /api/admin/users` — all users
- `GET /api/admin/listings` — all listings with fraud scores
- `GET /api/admin/flagged` — listings with fraudLevel Medium/High
- `DELETE /api/admin/listings/:id` — remove suspicious listing

---

### Phase 2 — Frontend: Mock Payment + Orders

#### [MODIFY] [ProductDetails.jsx](file:///c:/Users/HP/Desktop/BuyANDSell/client/src/pages/ProductDetails.jsx)
Replace Razorpay `handleBuyNow` with:
```js
const handleBuyNow = async () => {
  const res = await axios.post('/api/orders/create', { productId });
  navigate(`/mock-payment/${res.data.orderId}`);
};
```

#### [NEW] MockPayment.jsx
Animated mock payment page:
- Displays order summary (product, amount)
- Fake card input fields (no real validation)
- "Pay ₹XX,XXX" button
- 2-second loading animation → redirect to `/order-confirmed/:id`

#### [NEW] OrderConfirmed.jsx
Success page with:
- ✅ Animated checkmark
- Fake transaction ID display
- Order summary card
- "View My Orders" + "Continue Shopping" buttons

#### [NEW] Orders.jsx
Order history page (buyer view):
- List of all orders with status badges
- Product thumbnail + name + amount + date
- Status: Pending → Confirmed → Completed

---

### Phase 3 — Frontend: AI Features

#### [MODIFY] CreateProduct.jsx
Add two AI panels:
1. **"✨ Generate with AI" button** — calls `/api/ai/generate-listing`, auto-fills title/description/category/tags
2. **Price Recommendation widget** — auto-triggers when category/condition changes, shows min-max range + confidence bar + reasoning

#### [NEW] FraudWarning.jsx modal
- Shown when user tries to publish if `fraudLevel === 'High'`
- Displays risk score, level (color-coded), and reasons
- Buttons: "Edit Listing" | "Publish Anyway"

#### [MODIFY] Home.jsx
- Replace static search with AI-powered search bar
- On submit → `POST /api/ai/search` → redirect to `/search?q=...`

#### [NEW] SearchResults.jsx
- Reads `?q=` param, calls AI search API
- Displays extracted filters as chips (e.g., "Samsung", "Under ₹20k")
- Shows matching product cards

#### [NEW] AIAssistant.jsx
Full-page AI chat interface:
- Chat bubbles UI (user / AI)
- AI understands: "Show laptops under 50k", "gaming phones", etc.
- Displays product cards inline in AI response

#### [MODIFY] ProductCard.jsx
Add visual badges:
- 🤖 **AI Generated** badge (purple) if `aiGenerated: true`
- ⚠️ **Suspicious** badge (amber) if `fraudLevel: 'High'`

#### [NEW] AdminDashboard.jsx
Tabbed admin panel (only accessible to `role: "admin"` users):
- **Users tab**: Table of all users
- **All Listings tab**: Table with fraud scores color-coded
- **Flagged Listings tab**: Only Medium/High risk — with "Remove" button

#### [MODIFY] Navbar.jsx
Add links:
- 🤖 AI Assistant
- 📦 My Orders (for logged-in users)
- 🔧 Admin (only for admin users)

#### [MODIFY] App.jsx
Add routes:
```jsx
/mock-payment/:orderId
/order-confirmed/:orderId
/orders
/ai-assistant
/search
/admin
```

---

## Database Schema Summary

### Product (updated)
| Field | Type | New? |
|-------|------|------|
| title, description, price, images, category, condition, location, seller, isSold | existing | — |
| `aiGenerated` | Boolean | ✅ |
| `aiTitle` | String | ✅ |
| `aiDescription` | String | ✅ |
| `aiTags` | [String] | ✅ |
| `fraudScore` | Number (0-100) | ✅ |
| `fraudLevel` | Low/Medium/High | ✅ |
| `fraudReasons` | [String] | ✅ |
| `suggestedPriceMin` | Number | ✅ |
| `suggestedPriceMax` | Number | ✅ |

### Order (new)
| Field | Type |
|-------|------|
| `buyerId` | ObjectId → User |
| `sellerId` | ObjectId → User |
| `productId` | ObjectId → Product |
| `amount` | Number |
| `currency` | String (INR) |
| `status` | pending / confirmed / cancelled / completed |
| `paymentStatus` | pending / paid / failed |
| `transactionId` | String (fake) |
| `createdAt`, `updatedAt` | timestamps |

---

## Dependencies to Add/Remove

### Server
```
REMOVE: razorpay
ADD: @google/generative-ai uuid
```

### Client
```
ADD: (no new packages — using existing axios, framer-motion, lucide-react)
```

---

## Verification Plan

### Backend Tests (via terminal)
```bash
# Test AI listing generation
curl -X POST http://localhost:5000/api/ai/generate-listing \
  -H "Content-Type: application/json" \
  -d '{"condition":"Used - Good","notes":"Old iPhone, slight scratches"}'

# Test AI search
curl -X POST http://localhost:5000/api/ai/search \
  -d '{"query":"Samsung phone under 20000"}'
```

### Browser Testing
1. Create a listing → AI Generate button → verify form auto-fills
2. Set price → verify price recommendation appears
3. Submit listing → verify fraud analysis stored in DB
4. Click Buy Now → Mock Payment page → Pay → Order Confirmed
5. Visit `/orders` → see order history
6. Visit `/ai-assistant` → ask "Show me laptops" → product cards appear
7. Use search bar → results page with AI-extracted filters
8. Admin: visit `/admin` → see flagged listings
