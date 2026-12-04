# CampusBite — Full-Stack Restaurant Ordering & Delivery Application

## 1. Project Overview
**CampusBite** is a full-stack campus food ordering and delivery web application built to connect students (**Customers**), campus eateries (**Restaurant Owners**), and campus couriers (**Delivery Partners**). The application enforces strict role-based access control (RBAC), state-machine order transitions, item price snapshots, mock payment ledgers, return/refund workflows, and AI-powered order insights via the Gemini API.

---

## 2. Technology Stack
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES Modules)
* **Backend:** Python 3, FastAPI, Pydantic v2
* **ORM & Database:** SQLAlchemy ORM, PostgreSQL (Supabase)
* **Authentication & Security:** JWT (`Bearer` tokens), `bcrypt` password hashing, FastAPI dependency-based RBAC
* **AI Integration:** Google Gemini API (Order summaries & spending insights)
* **Deployment:** Vercel (Frontend), Render (Backend), Supabase (Managed PostgreSQL)

---

## 3. User Roles & Functional Requirements

### A. Customer (`role: CUSTOMER`)
1. Register and log in using JWT-based authentication.
2. Browse active campus restaurants and view their menus (dish name, description, `price_inr`, `is_available`, `image_url`).
3. Add items to a **single-restaurant cart** (adding from a different restaurant prompts to clear the existing cart).
4. Place an order with a campus delivery address, optional notes, and a **dummy payment mechanism** (`mock_paid`).
5. View paginated order history (`GET /orders`) and track real-time order statuses.
6. Update delivery address or cancel an order **only** while the order status is `PLACED`.
7. Submit a single food review (`rating` 1–5 + `comment`) after an order reaches `DELIVERED`.
8. Request a return/refund (`return_status: requested`) after `DELIVERED` and track owner approval/rejection notes.
9. Generate AI-powered order summaries and spending insights using the Gemini API.
10. Strict data isolation: Customers can only view and modify their own orders and reviews.

### B. Restaurant Owner (`role: OWNER`)
1. View restaurant performance metrics (`GET /owner/dashboard`: total orders, active orders, delivered revenue in INR, menu item count).
2. Manage restaurant menu items (`GET /owner/menu`, `POST /owner/menu`, `PATCH /owner/menu/{item_id}`): add dishes, edit prices/descriptions, and toggle `is_available`.
3. Process incoming orders for their restaurant (`GET /owner/orders`).
4. Advance order statuses (`PLACED` → `ACCEPTED` → `PREPARING` → `READY`) or cancel orders.
5. Assign a Delivery Partner (`READY` → `ASSIGNED` with `delivery_partner_id`).
6. Approve or reject customer return/refund requests (`approved` / `rejected`) with an optional `return_admin_note`.

### C. Delivery Partner (`role: DELIVERY`)
1. View orders assigned to them (`GET /delivery/orders`).
2. Update delivery status for assigned orders (`ASSIGNED` → `OUT_FOR_DELIVERY` → `DELIVERED`).

---

## 4. Order Status State Machine
All order status updates (`PATCH /orders/{order_id}/status`) must strictly follow these valid transitions:

| Current Status | Next Status | Responsible Role |
| :--- | :--- | :--- |
| `PLACED` | `ACCEPTED` | Restaurant Owner |
| `PLACED` | `CANCELLED` | Customer |
| `ACCEPTED` | `PREPARING` | Restaurant Owner |
| `ACCEPTED` | `CANCELLED` | Restaurant Owner |
| `PREPARING` | `READY` | Restaurant Owner |
| `PREPARING` | `CANCELLED` | Restaurant Owner |
| `READY` | `ASSIGNED` | Restaurant Owner |
| `READY` | `CANCELLED` | Restaurant Owner |
| `ASSIGNED` | `OUT_FOR_DELIVERY` | Assigned Delivery Partner |
| `ASSIGNED` | `CANCELLED` | Restaurant Owner |
| `OUT_FOR_DELIVERY` | `DELIVERED` | Assigned Delivery Partner |
| `OUT_FOR_DELIVERY` | `CANCELLED` | Restaurant Owner |

---

## 5. Database Schema (PostgreSQL / SQLAlchemy)
* **`users`:** `id`, `email` (unique), `password_hash`, `full_name`, `role` (`CUSTOMER`, `OWNER`, `DELIVERY`), `restaurant_id` (nullable FK), `profile_image_url`, `created_at`
* **`restaurants`:** `id`, `name`, `address_text`, `is_active`, `owner_user_id` (FK -> `users.id`)
* **`menu_items`:** `id`, `restaurant_id` (FK), `name`, `description`, `price_inr` (> 0), `is_available`, `image_url`, `created_at`
* **`orders`:** `id`, `customer_id`, `restaurant_id`, `delivery_partner_id` (nullable), `status`, `delivery_address_text`, `notes`, `subtotal_inr`, `payment_status` (`mock_paid`, `refund_pending`, `refunded`), `return_status` (`none`, `requested`, `approved`, `rejected`), `return_reason`, `return_admin_note`, `placed_at`, `updated_at`
* **`order_items`:** `id`, `order_id`, `menu_item_id`, `item_name_snapshot`, `unit_price_snapshot`, `quantity` *(snapshots preserve historical pricing)*
* **`reviews`:** `id`, `order_id` (unique FK), `customer_id` (FK), `rating`, `comment`, `created_at`
* **`payment_ledger`:** `id`, `order_id` (FK), `entry_type` (`mock_charge`, `refund_credit`), `amount_inr`, `note`, `created_by_user_id`, `created_at`
* **`admin_reminder_log`:** `id`, `order_id`, `restaurant_id`, `message`, `created_at`

---

## 6. API Conventions & Project Boundaries

### API Conventions
* **Paginated Responses:** List endpoints return `{ "items": [], "total": int, "page": int, "limit": int, "pages": int }`.
* **Error Format:** HTTP errors return `{ "detail": "..." }` or `{ "details": "..." }`.
* **Authentication:** Protected endpoints expect `Authorization: Bearer <access_token>`.

### Out of Scope (Project Boundaries)
* Real payment gateways, live UPI integrations, or payment webhooks (use mock payment flow).
* Live GPS, maps, or real-time coordinate tracking.
* WebSockets or server-sent push notifications (use standard REST polling/refresh).
* Binary file/image uploads (use HTTPS image URLs or local static assets).
* Multi-restaurant carts or automatic delivery partner dispatch algorithms.
* Vector databases or text embeddings.

---

## 7. Instructions for AI Code Assistants (GitHub Copilot)
* Maintain strict separation between FastAPI routes (`app/api/routes/`), Pydantic schemas (`app/schemas/`), and business logic (`app/services/`).
* Keep frontend Vanilla JS modular (`js/api.js` for fetch calls, `js/auth.js` for JWT session & navbar, `js/cart.js` for single-restaurant cart state, and `js/pages/*.js` for page-specific DOM rendering).
* Always escape user-generated text on the frontend using `escapeHtml()` before injecting into `innerHTML`.
