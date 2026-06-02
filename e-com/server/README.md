# MERN Shop — Backend API

## Tech Stack

Node.js 20, Express 5, MongoDB + Mongoose, JWT (access + refresh tokens), Razorpay, AWS S3, Nodemailer, Helmet, express-rate-limit

---

## Role-Based Access Control (RBAC)

| Role | Permissions |
|------|-------------|
| **Admin** | Full control — CRUD all products, manage users/roles, delete users, view all orders, analytics |
| **Seller** | Add products only — sees only own products in dashboard, no update/delete/user-mgmt |
| **User** | Customer — browse, purchase, manage own profile/orders/wishlist |

---

## Application Flow

### 1. Registration & Login Flow

```
┌─────────────┐     POST /api/auth/register      ┌─────────────┐
│   Client    │ ──────────────────────────────────▶│   Server    │
│  (React)    │                                    │  (Express)  │
└─────────────┘                                    └──────┬──────┘
                                                          │
                                              ┌───────────▼───────────┐
                                              │ 1. Validate input      │
                                              │ 2. Hash password       │
                                              │ 3. Create user (role:  │
                                              │    'user' default)     │
                                              │ 4. Generate JWT tokens │
                                              │ 5. Send verify email   │
                                              └───────────┬───────────┘
                                                          │
         ◀── Response: { accessToken, user } + httpOnly refreshToken cookie
```

### 2. Authentication Token Flow

```
┌──────────┐   Request + Bearer Token    ┌──────────┐
│  Client  │ ───────────────────────────▶ │  Server  │
└──────────┘                              └────┬─────┘
                                               │
                                    ┌──────────▼──────────┐
                                    │ verifyToken middleware│
                                    │ 1. Extract Bearer    │
                                    │ 2. jwt.verify()      │
                                    │ 3. Attach req.user   │
                                    └──────────┬──────────┘
                                               │
                         ┌─────────────────────┼─────────────────────┐
                         │                     │                     │
                    Token Valid            Token Expired         Token Invalid
                         │                     │                     │
                    Continue to            Client calls          Return 401
                    route handler       POST /api/auth/refresh
                                               │
                                    ┌──────────▼──────────┐
                                    │ Read refreshToken    │
                                    │ from httpOnly cookie │
                                    │ Verify + issue new   │
                                    │ access token         │
                                    └─────────────────────┘
```

### 3. Exit / Logout Flow

```
┌──────────┐    POST /api/auth/logout     ┌──────────┐
│  Client  │ ───────────────────────────▶ │  Server  │
└──────────┘                              └────┬─────┘
                                               │
                                    ┌──────────▼──────────┐
                                    │ 1. Clear refreshToken│
                                    │    from DB (user doc)│
                                    │ 2. Clear httpOnly    │
                                    │    cookie            │
                                    │ 3. Return success    │
                                    └──────────┬──────────┘
                                               │
         ◀── Response: { message: "Logged out" } + cleared cookie
                                               │
                                    ┌──────────▼──────────┐
                                    │ CLIENT SIDE:         │
                                    │ 1. Clear Redux state │
                                    │    (authSlice reset) │
                                    │ 2. Remove token from │
                                    │    localStorage      │
                                    │ 3. Redirect to /login│
                                    │ 4. RTK Query cache   │
                                    │    invalidated       │
                                    └─────────────────────┘
```

### 4. Admin — Create Admin Flow

```
Step 1: Register normally → POST /api/auth/register
Step 2: Promote in MongoDB (one-time):
        db.users.updateOne({email: "admin@email.com"}, {$set: {role: "admin"}})
Step 3: Admin logs in → gets full dashboard access
Step 4: Admin Dashboard → User Management:
        ┌────────────────────────────────────────────┐
        │         USER MANAGEMENT DASHBOARD          │
        ├────────────────────────────────────────────┤
        │ User       │ Email         │ Role │ Action │
        │ John       │ john@mail.com │ [▼]  │ 🗑️    │
        │            │               │ user │        │
        │            │               │seller│        │
        │            │               │admin │        │
        └────────────────────────────────────────────┘
        Admin can:
        • Change role → PUT /api/admin/users/:id/role { role: "seller" }
        • Delete user → DELETE /api/admin/users/:id
```

### 5. Seller Flow

```
┌───────────────────────────────────────────────────┐
│ Admin assigns 'seller' role via User Management   │
└───────────────────────┬───────────────────────────┘
                        │
                        ▼
┌───────────────────────────────────────────────────┐
│ Seller logs in → Navbar shows "Dashboard" link    │
│ Accesses /admin/products (Product Dashboard)      │
└───────────────────────┬───────────────────────────┘
                        │
         ┌──────────────┼──────────────┐
         │              │              │
    ✅ CAN DO      ❌ CANNOT        ❌ CANNOT
         │              │              │
  • View own        • Update       • Access /admin/users
    products          products     • Access /admin/orders
  • Add new         • Delete       • Access /admin/analytics
    products          products     • Modify other users
```

### 6. Product Dashboard Flow

```
┌─────────────────────────────────────────────────────┐
│             PRODUCT DASHBOARD                        │
├─────────────────────────────────────────────────────┤
│                                                     │
│  IF role === 'admin':                               │
│    → GET /api/products/my-products                  │
│    → Returns ALL products (no filter)               │
│    → Shows: Edit ✏️ | Delete 🗑️ | Add ➕            │
│    → "Added By" column shows creator name           │
│                                                     │
│  IF role === 'seller':                              │
│    → GET /api/products/my-products                  │
│    → Returns ONLY products where createdBy = userId │
│    → Shows: Add ➕ only (no edit/delete buttons)    │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### 7. Purchase / Checkout Flow

```
Add to Cart → /cart → /checkout (auth required)
     │
     ▼
POST /api/orders { items, shippingAddress, paymentMethod }
     │
     ▼
POST /api/payments/create-order { amount, orderId }
     │
     ▼
Razorpay Modal opens → User pays
     │
     ▼
POST /api/payments/verify { razorpay_payment_id, signature }
     │
     ▼
Order status → 'confirmed' → Redirect /order-success
```

### 8. Session Expiry / Force Exit Flow

```
Access Token Expired (15min):
  → Client gets 401 → auto-calls POST /api/auth/refresh
  → New access token issued (transparent to user)

Refresh Token Expired (7 days):
  → POST /api/auth/refresh returns 401
  → Client clears state → redirects to /login
  → User must re-authenticate

Force Logout (Admin deletes user):
  → User's next API call returns 401 ("User not found")
  → Client clears state → redirects to /login
```

---

## Local Setup

```bash
git clone <repo> && cd mern-shop/server
cp .env.example .env   # fill in values
npm install
npm run dev            # nodemon on port 5000
```

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb+srv://...` |
| `JWT_SECRET` | Secret for access tokens | Random 64-char string |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | Random 64-char string |
| `JWT_EXPIRE` | Access token expiry | `15m` |
| `JWT_REFRESH_EXPIRE` | Refresh token expiry | `7d` |
| `AWS_REGION` | AWS S3 region | `ap-south-1` |
| `AWS_S3_BUCKET` | S3 bucket name | `mern-shop-images` |
| `RAZORPAY_KEY_ID` | Razorpay key ID | `rzp_test_xxx` |
| `RAZORPAY_KEY_SECRET` | Razorpay key secret | `xxx` |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook secret | `xxx` |
| `EMAIL_HOST` | SMTP host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port | `587` |
| `EMAIL_USER` | Sender email | `you@gmail.com` |
| `EMAIL_PASS` | App password | `xxxx xxxx xxxx xxxx` |
| `CLIENT_URL` | Frontend URL | `http://localhost:5173` |
| `ALLOWED_ORIGINS` | CORS origins | `http://localhost:5173` |

---

## API Endpoints

### Auth `/api/auth`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/register` | ❌ | Register (default role: user) |
| POST | `/login` | ❌ | Login → access token + refresh cookie |
| POST | `/logout` | ❌ | Clear refresh cookie + DB token |
| POST | `/refresh` | ❌ | Refresh access token via cookie |
| POST | `/forgot-password` | ❌ | Send reset email |
| POST | `/reset-password/:token` | ❌ | Reset password |
| GET | `/verify-email/:token` | ❌ | Verify email |
| GET | `/me` | ✅ | Current user info |

### Products `/api/products`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/` | ❌ | List (search, filter, sort, paginate) |
| GET | `/:id` | ❌ | Single product by ID |
| GET | `/slug/:slug` | ❌ | Product by slug |
| GET | `/featured` | ❌ | Featured products (max 8) |
| GET | `/category/:catId` | ❌ | Products by category |
| GET | `/my-products` | 🔒 Admin/Seller | Seller→own; Admin→all |
| POST | `/` | 🔒 Admin/Seller | Create product |
| PUT | `/:id` | 🔒 Admin | Update (admin only) |
| DELETE | `/:id` | 🔒 Admin | Delete (admin only) |

### Orders `/api/orders`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/` | ✅ | Create order |
| GET | `/my-orders` | ✅ | User's orders |
| GET | `/:id` | ✅ | Order details |
| PUT | `/:id/cancel` | ✅ | Cancel order |
| GET | `/` | 🔒 Admin | All orders |
| PUT | `/:id/status` | 🔒 Admin | Update status |

### Payments `/api/payments`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/create-order` | ✅ | Create Razorpay order |
| POST | `/verify` | ✅ | Verify payment |
| POST | `/webhook` | ❌ | Razorpay webhook |
| POST | `/refund/:orderId` | 🔒 Admin | Refund |

### Users `/api/users`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/profile` | ✅ | Get profile |
| PUT | `/profile` | ✅ | Update profile |
| PUT | `/change-password` | ✅ | Change password |
| POST | `/address` | ✅ | Add address |
| PUT | `/address/:addrId` | ✅ | Update address |
| DELETE | `/address/:addrId` | ✅ | Delete address |
| POST | `/wishlist/:productId` | ✅ | Toggle wishlist |
| GET | `/wishlist` | ✅ | Get wishlist |

### Reviews `/api/reviews`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/product/:productId` | ✅ | Add review |
| PUT | `/:reviewId` | ✅ | Update own review |
| DELETE | `/:reviewId` | ✅ | Delete (owner/admin) |
| GET | `/product/:productId` | ❌ | Get reviews |

### Coupons `/api/coupons`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/validate` | ✅ | Validate code |
| POST | `/` | 🔒 Admin | Create |
| GET | `/` | 🔒 Admin | List all |
| PUT | `/:id` | 🔒 Admin | Update |
| DELETE | `/:id` | 🔒 Admin | Delete |

### Admin `/api/admin`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/dashboard` | 🔒 Admin | Stats (revenue, orders, users) |
| GET | `/analytics` | 🔒 Admin | Monthly analytics (12 months) |
| GET | `/users` | 🔒 Admin | All users (paginated) |
| PUT | `/users/:id/role` | 🔒 Admin | Change role (user/seller/admin) |
| DELETE | `/users/:id` | 🔒 Admin | Delete user |

---

## Middleware Stack

```
Request → helmet → cors → rate-limit → json parser
       → cookie-parser → routes → error handler

Protected routes: verifyToken → isAdmin / isAdminOrSeller → handler
```

---

## Project Structure

```
server/
├── config/
│   ├── db.js              # MongoDB connection
│   ├── razorpay.js        # Razorpay instance (optional)
│   └── s3.js              # AWS S3 client + presigned URLs
├── controllers/
│   ├── authController.js  # Register, login, logout, refresh, password reset
│   ├── productController.js # CRUD + my-products (role-based)
│   ├── orderController.js # Order creation, status, cancellation
│   ├── paymentController.js # Razorpay create/verify/webhook/refund
│   ├── userController.js  # Profile, addresses, wishlist
│   ├── reviewController.js # Product reviews
│   ├── couponController.js # Coupon management
│   └── adminController.js # Dashboard, analytics, user management
├── middleware/
│   ├── auth.js            # verifyToken, isAdmin, isAdminOrSeller
│   ├── error.js           # Global error handler
│   └── upload.js          # Multer-S3 file upload
├── models/
│   ├── User.js            # User schema (roles: user/seller/admin)
│   ├── Product.js         # Product schema (createdBy tracks owner)
│   ├── Order.js           # Order schema
│   ├── Review.js          # Review schema
│   ├── Category.js        # Category schema
│   └── Coupon.js          # Coupon schema
├── routes/
│   ├── auth.js
│   ├── products.js
│   ├── orders.js
│   ├── payments.js
│   ├── users.js
│   ├── reviews.js
│   ├── coupons.js
│   └── admin.js
├── utils/
│   ├── apiFeatures.js     # Search, filter, sort, paginate
│   ├── sendEmail.js       # Nodemailer transporter
│   └── seeder.js          # Seed demo data
├── server.js              # App entry point
├── .env.example
└── package.json
```

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start with nodemon (development) |
| `npm start` | Start production server |
| `npm run seed` | Seed demo products + categories |
