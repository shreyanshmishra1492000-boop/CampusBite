import { data, saveData } from "../data.js";
import { renderNavbar, requireRole, updateCartCount } from "../auth.js";
import { escapeHtml } from "../helper.js";
import { getCart, clearCart, updateItemQty, getCartSubtotal } from "../cart.js";

const user = requireRole("customer");
renderNavbar();

const container = document.getElementById("cart-container");
const msgBox = document.getElementById("msg");

function showMessage(text, isError = false) {
    msgBox.textContent = text;
    msgBox.className = isError ? "msg msg-error" : "msg msg-success";
}

function renderCart() {
    const cart = getCart();

    if (!cart.restaurant_id || cart.items.length === 0) {
        container.innerHTML = `
            <div class="empty">
                <h3>Your cart is empty</h3>
                <p class="muted">Browse campus restaurants to add delicious food.</p>
                <a href="index.html" class="btn">Browse Restaurants</a>
            </div>
        `;
        return;
    }

    const restaurant = data.restaurants.find((r) => r.id === cart.restaurant_id);
    const restaurantName = restaurant ? restaurant.name : "Unknown Restaurant";
    const subtotal = getCartSubtotal();

    container.innerHTML = `
        <div class="cart-layout">
            <div class="card">
                <div class="cart-rest-header">
                    <div>
                        <span class="muted">Ordering from</span>
                        <h2>${escapeHtml(restaurantName)}</h2>
                    </div>
                    <button class="btn btn-secondary" id="clear-cart-btn">Clear Cart</button>
                </div>

                <div class="cart-items">
                    ${cart.items.map((item) => `
                        <div class="cart-item">
                            <div>
                                <h4>${escapeHtml(item.name)}</h4>
                                <span class="muted">₹${item.price_INR} each</span>
                            </div>
                            <div class="qty-controls">
                                <button class="btn btn-secondary qty-btn" data-id="${item.id}" data-delta="-1">-</button>
                                <span class="qty-val">${item.qty}</span>
                                <button class="btn btn-secondary qty-btn" data-id="${item.id}" data-delta="1">+</button>
                                <span class="item-total">₹${item.price_INR * item.qty}</span>
                            </div>
                        </div>
                    `).join("")}
                </div>

                <div class="cart-summary">
                    <span>Total Payable</span>
                    <span class="price">₹${subtotal}</span>
                </div>
            </div>

            <form id="checkout-form" class="card">
                <h3>Delivery &amp; Dummy Payment</h3>

                <div class="form-group">
                    <label for="address">Campus Delivery Address *</label>
                    <input type="text" id="address" placeholder="e.g., Hostel 3, Room 204" required>
                </div>

                <div class="form-group">
                    <label for="notes">Cooking / Delivery Notes (Optional)</label>
                    <textarea id="notes" rows="2" placeholder="e.g., Less spicy, call on arrival"></textarea>
                </div>

                <div class="form-group">
                    <label for="payment-method">Dummy Payment Method</label>
                    <select id="payment-method" required>
                        <option value="mock_upi">Dummy UPI (Instant Pay)</option>
                        <option value="mock_wallet">CampusBite Student Wallet</option>
                        <option value="mock_card">Dummy Debit / Credit Card</option>
                    </select>
                </div>

                <button type="submit" class="btn" style="width: 100%;">
                    Pay ₹${subtotal} &amp; Place Order
                </button>
            </form>
        </div>
    `;

    // Quantity +/- handlers
    container.querySelectorAll(".qty-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const id = Number(btn.dataset.id);
            const delta = Number(btn.dataset.delta);
            updateItemQty(id, delta);
            updateCartCount();
            renderCart();
        });
    });

    // Clear cart handler
    document.getElementById("clear-cart-btn").addEventListener("click", () => {
        clearCart();
        updateCartCount();
        renderCart();
    });

    // Dummy checkout & order creation
    document.getElementById("checkout-form").addEventListener("submit", (e) => {
        e.preventDefault();

        const address = document.getElementById("address").value.trim();
        const notes = document.getElementById("notes").value.trim() || null;

        if (!address) {
            showMessage("Please enter a delivery address.", true);
            return;
        }

        const nextOrderId = data.orders.length > 0
            ? Math.max(...data.orders.map((o) => o.id)) + 1
            : 1;

        const now = new Date().toISOString();
        const newOrder = {
            id: nextOrderId,
            customer_id: user.id,
            customer_name: user.full_name,
            restaurant_id: cart.restaurant_id,
            restaurant_name: restaurantName,
            delivery_partner_id: null,
            delivery_partner_name: null,
            status: "PLACED",
            delivery_address_text: address,
            notes,
            subtotal_inr: subtotal,
            payment_status: "mock_paid",
            return_status: "none",
            return_reason: null,
            return_admin_note: null,
            placed_at: now,
            updated_at: now,
            items: cart.items.map((i) => [i.id, i.name, i.price_INR, i.qty]),
            review: null
        };

        data.orders.unshift(newOrder);
        saveData();
        clearCart();
        updateCartCount();

        showMessage("Dummy payment successful! Redirecting to your orders...");
        setTimeout(() => {
            location.href = "customer.html";
        }, 1000);
    });
}

renderCart();
