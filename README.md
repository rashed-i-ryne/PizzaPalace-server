# PizzaPalace — Backend API

REST API and authentication server for **PizzaPalace**, built with Express.js, MongoDB, Better Auth, and Stripe. It handles session and Google OAuth authentication, role-based access control (`customer`, `vendor`, `admin`), menu CRUD operations, order tracking, and Stripe Checkout payment verification.

- **Live API:** https://pizzapalace-server.onrender.com
- **Live Frontend:** https://pizzapalace-chi.vercel.app
- **Client Repository:** https://github.com/rashed-i-ryne/pizzapalace-client

---

## Tech Stack

- **Runtime & Framework:** Node.js (ES Modules) & Express.js
- **Database:** MongoDB Atlas (native `mongodb` driver)
- **Authentication:** Better Auth (`better-auth`, `@better-auth/mongo-adapter`, `jwt` plugin) + Google OAuth 2.0
- **Payments:** Stripe SDK (Checkout Sessions & raw-body Webhook listener)
- **Security & Middleware:** CORS with credentials, `trust proxy` configuration, role & block-status verification

---

## Core Architecture Details

- **Authentication & Cross-Domain Sessions:** Configured with `sameSite: "none"` and `secure: true` in production so HTTP-only session cookies work reliably between Vercel (`pizzapalace-chi.vercel.app`) and Render (`pizzapalace-server.onrender.com`).
- **Role-Based Access Control (`authMiddleware.js`):**
  - `verifyToken` validates the incoming Better Auth session and rejects requests if `user.isBlocked` is `true`.
  - `verifyRole(...roles)` restricts sensitive endpoints to `vendor` or `admin` accounts.
- **Instant Session Revocation:** Blocking a user via the admin endpoint updates `isBlocked: true` and deletes all active sessions for that user from MongoDB immediately.
- **Stripe Webhook Ordering:** `/api/stripe/webhook` is mounted with `express.raw({ type: "application/json" })` prior to `express.json()` so Stripe signature verification succeeds on raw request buffers.

---

## Project Structure

```text
app-server/
├── src/
│   ├── config/
│   │   ├── auth.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── orderController.js
│   │   ├── pizzaController.js
│   │   ├── stripeController.js
│   │   └── userController.js
│   ├── middlewares/
│   │   └── authMiddleware.js
│   └── routes/
│       └── apiRoutes.js
├── index.js
└── package.json
```

---

## API Endpoints

### Health & Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Service health check |
| `ALL` | `/api/auth/*` | Public | Better Auth handlers (sign-up, sign-in, Google OAuth, session, sign-out) |
| `GET` | `/api/me` | Authenticated | Returns the current logged-in user profile |

### Pizza Menu
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/pizzas` | Public | Fetch all pizzas (supports `?category=` and `?search=` query params) |
| `GET` | `/api/pizzas/:id` | Public | Fetch a single pizza by MongoDB ID |
| `POST` | `/api/pizzas` | Vendor / Admin | Create a new menu item |
| `PATCH` | `/api/pizzas/:id` | Vendor / Admin | Update a menu item (vendors can only edit their own items) |
| `DELETE` | `/api/pizzas/:id` | Vendor / Admin | Delete a menu item (vendors can only delete their own items) |

### Orders & Stripe Payments
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/orders` | Authenticated | Place a Cash on Delivery order |
| `GET` | `/api/orders/my-orders` | Authenticated | Fetch orders belonging to the logged-in customer |
| `GET` | `/api/orders` | Vendor / Admin | Fetch all customer orders for the kitchen board |
| `PATCH` | `/api/orders/:id/status` | Vendor / Admin | Update order status (`pending`, `preparing`, `out-for-delivery`, `delivered`, `cancelled`) |
| `POST` | `/api/stripe/create-checkout-session` | Authenticated | Create a pending order and return a Stripe Checkout URL |
| `GET` | `/api/stripe/verify-session/:sessionId` | Authenticated | Verify payment status after Stripe redirect and mark order `paid` |
| `POST` | `/api/stripe/webhook` | Stripe Webhook | Listen for `checkout.session.completed` events and mark orders `paid` |

### Admin Management
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/stats` | Admin | Retrieve total users, blocked count, pizzas, orders, and revenue |
| `GET` | `/api/admin/users` | Admin | List all users (supports `?search=` and `?role=`) |
| `PATCH` | `/api/admin/users/:id/role` | Admin | Update a user's role (`customer`, `vendor`, `admin`) |
| `PATCH` | `/api/admin/users/:id/block` | Admin | Block or unblock a user and revoke active sessions |

---

## Running Locally

1. **Clone the repository and install dependencies:**
   ```bash
   git clone [https://github.com/rashed-i-ryne/pizzapalace-server.git](https://github.com/rashed-i-ryne/pizzapalace-server.git)
   cd pizzapalace-server
   npm install
   ```

2. **Create a `.env` file in the root directory:**
   ```env
   PORT=8000
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000
   BETTER_AUTH_URL=http://localhost:8000
   BETTER_AUTH_SECRET=your_random_32_character_secret
   MONGODB_URI=your_mongodb_atlas_connection_uri
   GOOGLE_CLIENT_ID=your_google_oauth_client_id
   GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
   STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret
   ```

3. **Start the server:**
   ```bash
   npm run dev
   ```
   The API will listen on `http://localhost:8000`.

---

## Deployment

Hosted on **Render** (`npm install` build command, `npm start` start command). In production, set `NODE_ENV=production`, `CLIENT_URL=https://pizzapalace-chi.vercel.app`, and `BETTER_AUTH_URL=https://pizzapalace-server.onrender.com`, and configure your Stripe webhook endpoint to point to `https://pizzapalace-server.onrender.com/api/stripe/webhook`.

---

## Author

**Md. Rashedul Islam** — [@rashed-i-ryne](https://github.com/rashed-i-ryne)