# Tech_Stack:
- Backend: Python, FastAPI
- ORM: SQLAlchemy
- Database: PorstgreSQL(Supabase)

# Layers:

- main.py -->CORS
- Routes --->404
- Dependencies --->Security
- Validation --->Shema -JSON Body
- Business Rules -->Service/
- Database --->models/, db/sessio.py

# Backend forlders:

app/
- main.py  // start here
- core/    // settings: read the .env, security:
    - config.py    // read the env and serve
    - security.py  // hash a password sign a JWT
- db/
    - session.py
    - seed.py
- models/
    - enums.py
    - user.py
    - restaurant.py
    - order.py
    - review.py
    - payment.py
    - reminder.py
- scemas/
    - common.py
    - user.py
    - restaurant.py
    - order.py
    - dashboard
- api 
    - deps.py  // role, getCurrentUser
    - routes/    // list of all the routes
       - health.py  // health check route
       - restaurants.py
       - order.py
       - owner.py
       - delivery.py
- services/
       - order_service.py
       - reminder_service.py
- utils/         // small and generic common or helper functions
       - pagination.py
.env   // ignore from git
.env.example
requiremen.txt

# Tables

- user 
    // store user information such as:
    - id: PK
    - email(unique)
    -  passord_hash: (bcrypt)
    - full_name
    - role: CUSTOMER, OWNER, DELIVERY
    - restaurant_id(nullable)- FK -> restaurants table
    - profile_image_url {nullable HTTPS URL} - https
    - created_at- timestamp

- restaurants
    // store:
    - id: pk
    - name
    -  address_text
    - is_active
    - owner_user_id FK -> users

- menu_items
    // store:
    - id: PK
    - restaurant_id:
    - name 
    - description
    - price_inr: >0
    - is_available: boolean 
    - image_url: nullable
    - created_at

- orders
    // store:
    - id: PK
    - customer_id:
    - restaurant_id:
    - delivery_partner_id (nullable)
    - status
    - delivery_address_text 
    - notes(nullable)
    - subtotal_inr
    - payment_status
    - return_status
    - return_reason(nullable)
    - return_admin_note(nullable)
    - placed_at
    - updated_at

- supported payment_status values:
    - mock_paid
    - refund pending
    - refunded
- supported return_status values:
    - none(default)
    - requested
    - approved
    - rejected

- order_items
    // store:
    - id: pk
    - order_id:
    - menu_item_id
    - item_name_snapshot
    - unit_price_snapshot
    - quantity
    - The order item name and price must be stored as snapshot so that future menu changes do not affect previosu orders.

- reviews:
    // store:
    - id
    - order_id(unique): fk -> orders
    - customer_id fk -> users
    - rating
    - comment
    - created_at: timestamp
    - A customer should be allowed to submit only one review per order

- payment_ledger:
    // store:
    - id: Pk
    - order_id: fk -> orders
    - entry_type
    - amount_inr
    - note
    - created_by_user_id: fk -> users
    - created_at: timestamp
    - A customer should be allowed to submit only one review per order

- supported_ledger_entry_types:
    - mock_charge
    - refund credit

- admin_reminder_log:
    // store:
    - id:
    - oder_id
    - restaurant_id
    - message
    - created_at

- status transition:
## Valid order transitions

Current Status	    Next Status	          Responsible Role
PLACED	            ACCEPTED	          Restaurant Owner
PLACED	            CANCELLED	          Customer
ACCEPTED            PREPARING	          Restaurant Owner
ACCEPTED            CANCELLED	          Restaurant Owner
PREPARING           READY	              Restaurant Owner
PREPARING           CANCELLED	          Restaurant Owner
READY	            ASSIGNED	          Restaurant Owner
READY	            CANCELLED	          Restaurant Owner
ASSIGNED            OUT_FOR_DELIVERY	  Assigned Delivery Partner
ASSIGNED            CANCELLED	          Restaurant Owner
OUT_FOR_DELIVERY	DELIVERED	          Assigned Delivery Partner
OUT_FOR_DELIVERY	CANCELLED	          Restaurant Owner

    
- lists are paginated:
{
    "items" : [],
    "total" : 21,
    "page"  : 1, 
    "limit" : 10,
    "pages" : 3
}

- errors:
{
    details: ""
}




