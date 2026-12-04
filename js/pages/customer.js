import { data, saveData } from "../data.js";
import { renderNavbar, requireRole } from "../auth.js";
import { escapeHtml, badge } from "../helper.js";

const user = requireRole("customer");
renderNavbar();

const ordersBox = document.getElementById("orders-list");
const msgBox = document.getElementById("msg");
const aiBtn = document.getElementById("ai-insights-btn");
const aiBox = document.getElementById("ai-box");

function showMessage(text, isError = false) {
    msgBox.textContent = text;
    msgBox.className = isError ? "msg msg-error" : "msg msg-success";
}

function renderOrders() {
    const myOrders = data.orders
        .filter((o) => o.customer_id === user.id)
        .sort((a, b) => new Date(b.placed_at) - new Date(a.placed_at));

    if (myOrders.length === 0) {
        ordersBox.innerHTML = `
            <div class="empty">
                <h3>No orders yet</h3>
                <p class="muted">Hungry? Explore campus restaurants and place your first order.</p>
                <a href="index.html" class="btn">Browse Restaurants</a>
            </div>
        `;
        return;
    }

    ordersBox.innerHTML = myOrders.map((order) => {
        const itemsHtml = order.items
            .map(([, name, price, qty]) => `<li>${qty}x ${escapeHtml(name)} — ₹${price * qty}</li>`)
            .join("");

        let actionsHtml = "";

        // 1. PLACED status: allow address edit or cancellation
        if (order.status === "PLACED") {
            actionsHtml += `
                <div class="order-actions">
                    <button class="btn btn-secondary edit-addr-btn" data-id="${order.id}">Update Address</button>
                    <button class="btn btn-danger cancel-order-btn" data-id="${order.id}">Cancel Order</button>
                </div>
            `;
        }

        // 2. DELIVERED status: review & return/refund options
        if (order.status === "DELIVERED") {
            if (order.review) {
                actionsHtml += `
                    <div class="review-box">
                        <strong>Your Review (${order.review.rating}/5 ★):</strong>
                        <p class="muted" style="margin: 4px 0 0;">"${escapeHtml(order.review.comment)}"</p>
                    </div>
                `;
            } else {
                actionsHtml += `
                    <form class="inline-form review-form" data-id="${order.id}">
                        <strong>Leave a Food Review</strong>
                        <div class="inline-row">
                            <select name="rating" required>
                                <option value="5">5 ★ - Excellent</option>
                                <option value="4">4 ★ - Good</option>
                                <option value="3">3 ★ - Average</option>
                                <option value="2">2 ★ - Poor</option>
                                <option value="1">1 ★ - Bad</option>
                            </select>
                            <input type="text" name="comment" placeholder="How was the food?" required>
                            <button type="submit" class="btn">Submit Review</button>
                        </div>
                    </form>
                `;
            }

            if (order.return_status && order.return_status !== "none") {
                actionsHtml += `
                    <div class="return-box">
                        <strong>Return / Refund Status:</strong> ${badge(order.return_status.toUpperCase())}
                        <p class="muted" style="margin: 4px 0 0;">Reason: ${escapeHtml(order.return_reason || "")}</p>
                        ${order.return_admin_note ? `<p class="muted">Restaurant Note: ${escapeHtml(order.return_admin_note)}</p>` : ""}
                    </div>
                `;
            } else {
                actionsHtml += `
                    <form class="inline-form return-form" data-id="${order.id}">
                        <strong>Request Return / Refund</strong>
                        <div class="inline-row">
                            <input type="text" name="reason" placeholder="Reason (e.g., Cold food, missing item)" required>
                            <button type="submit" class="btn btn-secondary">Request Refund</button>
                        </div>
                    </form>
                `;
            }
        }

        return `
            <div class="card order-card">
                <div class="order-top">
                    <div>
                        <span class="muted">Order #${order.id} • ${new Date(order.placed_at).toLocaleString()}</span>
                        <h3>${escapeHtml(order.restaurant_name)}</h3>
                    </div>
                    <div class="order-badges">
                        ${badge(order.status)}
                        <span class="price">₹${order.subtotal_inr}</span>
                    </div>
                </div>

                <ul class="order-items-list">${itemsHtml}</ul>

                <div class="order-meta">
                    <p><strong>Delivery Address:</strong> ${escapeHtml(order.delivery_address_text)}</p>
                    ${order.notes ? `<p><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ""}
                    <p><strong>Payment:</strong> ${escapeHtml(order.payment_status)} ${order.delivery_partner_name ? `• <strong>Partner:</strong> ${escapeHtml(order.delivery_partner_name)}` : ""}</p>
                </div>

                ${actionsHtml}
            </div>
        `;
    }).join("");
}

// Event delegation for Update Address & Cancel Order
ordersBox.addEventListener("click", (e) => {
    const editBtn = e.target.closest(".edit-addr-btn");
    if (editBtn) {
        const orderId = Number(editBtn.dataset.id);
        const order = data.orders.find((o) => o.id === orderId && o.customer_id === user.id);
        if (!order || order.status !== "PLACED") return;

        const newAddress = prompt("Enter updated campus delivery address:", order.delivery_address_text);
        if (newAddress && newAddress.trim()) {
            order.delivery_address_text = newAddress.trim();
            order.updated_at = new Date().toISOString();
            saveData();
            renderOrders();
            showMessage(`Delivery address updated for Order #${order.id}.`);
        }
        return;
    }

    const cancelBtn = e.target.closest(".cancel-order-btn");
    if (cancelBtn) {
        const orderId = Number(cancelBtn.dataset.id);
        const order = data.orders.find((o) => o.id === orderId && o.customer_id === user.id);
        if (!order || order.status !== "PLACED") return;

        if (confirm(`Are you sure you want to cancel Order #${order.id}?`)) {
            order.status = "CANCELLED";
            order.updated_at = new Date().toISOString();
            saveData();
            renderOrders();
            showMessage(`Order #${order.id} has been cancelled.`);
        }
    }
});

// Event delegation for Review & Return forms
ordersBox.addEventListener("submit", (e) => {
    e.preventDefault();

    if (e.target.classList.contains("review-form")) {
        const orderId = Number(e.target.dataset.id);
        const order = data.orders.find((o) => o.id === orderId && o.customer_id === user.id);
        if (!order) return;

        const rating = Number(e.target.rating.value);
        const comment = e.target.comment.value.trim();
        order.review = { rating, comment };
        saveData();
        renderOrders();
        showMessage(`Thank you! Your ${rating}-star review was submitted.`);
    }

    if (e.target.classList.contains("return-form")) {
        const orderId = Number(e.target.dataset.id);
        const order = data.orders.find((o) => o.id === orderId && o.customer_id === user.id);
        if (!order) return;

        const reason = e.target.reason.value.trim();
        order.return_status = "requested";
        order.return_reason = reason;
        order.updated_at = new Date().toISOString();
        saveData();
        renderOrders();
        showMessage(`Return/refund requested for Order #${order.id}.`);
    }
});

// AI Order Insights (Mocked summary ready for Gemini API integration)
aiBtn.addEventListener("click", () => {
    const myOrders = data.orders.filter((o) => o.customer_id === user.id);
    const validOrders = myOrders.filter((o) => o.status !== "CANCELLED");
    const totalSpent = validOrders.reduce((sum, o) => sum + o.subtotal_inr, 0);

    const restCounts = {};
    validOrders.forEach((o) => {
        restCounts[o.restaurant_name] = (restCounts[o.restaurant_name] || 0) + 1;
    });
    const favRestaurant = Object.entries(restCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "None yet";

    aiBox.style.display = "block";
    aiBox.innerHTML = `
        <h3>AI Order Summary &amp; Insights</h3>
        <p><strong>Total Completed/Active Orders:</strong> ${validOrders.length} (Total Spent: ₹${totalSpent})</p>
        <p><strong>Favorite Campus Spot:</strong> ${escapeHtml(favRestaurant)}</p>
        <p class="muted" style="margin-top: 6px; margin-bottom: 0;">
            Tip: You frequently order quick campus meals. Try bundling sides with your main dish to save on repeat orders!
        </p>
    `;
});

renderOrders();
