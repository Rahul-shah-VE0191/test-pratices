# MERN Shop — Frontend

## Tech Stack

React 18, Vite, Tailwind CSS, Redux Toolkit + RTK Query, React Router v6, Framer Motion, Razorpay Checkout

---

## Role-Based UI Access

| Role | Dashboard Access |
|------|-----------------|
| **Admin** | Full admin panel — Products (all), Users, Orders, Analytics |
| **Seller** | Product Dashboard only — view own products + add new |
| **User** | Customer pages — Shop, Cart, Checkout, Orders, Wishlist |

---

## Application Flow

### 1. Login → Role Detection → Route Access

```
User logs in → POST /api/auth/login
     │
     ▼
Response: { user: { role: 'admin'|'seller'|'user' }, accessToken }
     │
     ▼
Redux authSlice stores user + token
     │
     ├── role === 'admin'  → Navbar shows "Admin Dashboard" link
     ├── role === 'seller' → Navbar shows "Dashboard" link (products only)
     └── role === 'user'   → Normal customer navigation
```

### 2. Logout / Exit Flow

```
User clicks "Logout"
     │
     ▼
┌─────────────────────────────────────────────────┐
│ 1. Dispatch logout action                        │
│ 2. POST /api/auth/logout (clears server cookie)  │
│ 3. authSlice.reset() → clear user + token        │
│ 4. localStorage.removeItem('accessToken')        │
│ 5. RTK Query → resetApiState (clear all cache)   │
│ 6. Navigate to /login                            │
└─────────────────────────────────────────────────┘

Auto-Logout (Token Expired):
┌─────────────────────────────────────────────────┐
│ API call returns 401                             │
│ → baseQuery interceptor tries POST /refresh      │
│ → If refresh fails (also 401):                   │
│     • Clear Redux state                          │
│     • Redirect to /login                         │
│     • Toast: "Session expired, please login"     │
└─────────────────────────────────────────────────┘
```

### 3. Admin Panel Flow

```
/admin              → AdminDashboard (stats, revenue, recent orders)
/admin/products     → Product Dashboard (ALL products, edit/delete)
/admin/products/add → Add Product form
/admin/orders       → Order management (status updates)
/admin/users        → User Management (role changes, delete)
```

### 4. Seller Panel Flow

```
/admin/products     → Product Dashboard (OWN products only, no edit/delete)
/admin/products/add → Add Product form
```

### 5. Customer Flow

```
/ (Home) → /shop → /product/:slug → Add to Cart
     │
     ▼
/cart → /checkout (ProtectedRoute) → Razorpay Payment → /order-success
     │
     ▼
/dashboard → /orders → /profile → /wishlist
```

---

## Local Setup

```bash
cd mern-shop/client
cp .env.example .env
npm install
npm run dev            # Vite on port 5173
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |
| `VITE_RAZORPAY_KEY_ID` | Razorpay public key | `rzp_test_xxx` |

---

## Project Structure

```
src/
├── components/
│   ├── common/        # Navbar, Footer, Loader
│   ├── product/       # ProductCard
│   ├── cart/          # CartDrawer
│   ├── auth/          # ProtectedRoute, AdminRoute (admin+seller)
│   └── admin/         # Admin-specific UI
├── pages/
│   ├── Home.jsx       # Landing (hero, featured, promos)
│   ├── Shop.jsx       # Product listing with filters
│   ├── ProductDetail  # Full product view
│   ├── Cart.jsx       # Cart page
│   ├── Checkout.jsx   # Multi-step checkout
│   ├── OrderSuccess   # Confirmation
│   ├── auth/          # Login, Register, ForgotPassword
│   ├── user/          # Dashboard, Profile, Orders, Wishlist
│   └── admin/         # AdminDashboard, Products, AddProduct, Orders, Users
├── store/
│   ├── store.js       # Redux store
│   ├── slices/        # authSlice, cartSlice
│   └── api/           # RTK Query: apiSlice, productsApi, ordersApi, paymentsApi
├── App.jsx            # All routes
├── main.jsx           # Entry point
└── index.css          # Tailwind + custom styles
```

---

## Route Guards

| Guard | Allows | Redirects to |
|-------|--------|--------------|
| `ProtectedRoute` | Any authenticated user | `/login` |
| `AdminRoute` | `admin` or `seller` role | `/` (home) |

---

## Pages & Routes

| Route | Page | Auth | Role |
|-------|------|------|------|
| `/` | Home | ❌ | All |
| `/shop` | Shop | ❌ | All |
| `/product/:slug` | ProductDetail | ❌ | All |
| `/cart` | Cart | ❌ | All |
| `/login` | Login | ❌ | All |
| `/register` | Register | ❌ | All |
| `/forgot-password` | ForgotPassword | ❌ | All |
| `/checkout` | Checkout | ✅ | All |
| `/order-success` | OrderSuccess | ✅ | All |
| `/dashboard` | Dashboard | ✅ | All |
| `/profile` | Profile | ✅ | All |
| `/orders` | Orders | ✅ | All |
| `/wishlist` | Wishlist | ✅ | All |
| `/admin` | AdminDashboard | 🔒 | Admin |
| `/admin/products` | Products | 🔒 | Admin + Seller |
| `/admin/products/add` | AddProduct | 🔒 | Admin + Seller |
| `/admin/orders` | Orders | 🔒 | Admin |
| `/admin/users` | Users | 🔒 | Admin |

---

## State Management

### Redux Slices
- **authSlice** — user, accessToken, login/logout/reset
- **cartSlice** — items, add/remove/update, coupon, localStorage persistence

### RTK Query API Slices
- **apiSlice** — Base query with 401 auto-refresh interceptor
- **productsApi** — getProducts, getFeatured, getMyProducts, create/update/delete
- **ordersApi** — Create, user orders, admin orders, status updates
- **paymentsApi** — Razorpay order creation + verification

---

## Design System

| Token | Value |
|-------|-------|
| Primary | `#e94560` (vibrant red) |
| Navy | `#0f3460` |
| Dark | `#16213e` |
| Darker (bg) | `#0a0f1a` |
| Glass | `rgba(255,255,255,0.05)` |
| Heading Font | Space Grotesk |
| Body Font | Inter |

### Custom Tailwind Utilities
- `.btn-primary` — Red gradient with hover glow
- `.btn-outline` — Outlined primary button
- `.glass-card` — Glassmorphism (blur + border)
- `.input-field` — Dark input with focus border

---

## Razorpay Frontend Flow

```javascript
// 1. Create order on backend
const { data } = await createRazorpayOrder({ amount, orderId });

// 2. Open Razorpay modal
const rzp = new window.Razorpay({
  key: import.meta.env.VITE_RAZORPAY_KEY_ID,
  amount: data.amount,
  currency: data.currency,
  order_id: data.razorpayOrderId,
  handler: async (response) => {
    // 3. Verify on backend
    await verifyPayment({ ...response, orderId });
    dispatch(clearCart());
    navigate('/order-success');
  },
  theme: { color: '#e94560' },
});
rzp.open();
```

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Vite dev server (HMR) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | ESLint check |
