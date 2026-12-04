import { data, saveData } from "../data.js";
import { renderNavbar, requireRole } from "../auth.js";
import { escapeHtml, badge } from "../helper.js";

const user = requireRole("delivery");
renderNavbar();

const ordersBox = document.getElementById("delivery-orders");
const msgBox = document.getElementById("msg");

function showMessage(text, isError = false) {
    msgBox.textContent = text;
    msgBox.className = isError ? "msg msg-error" : "msg msg-success";
}

function renderDeliveries() {
    const assignedOrders = data.orders
        .filter((o) => o.delivery_partner_id === user.id)
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    if (assignedOrders.length === 0) {
        ordersBox.innerHTML = `
            <div class="empty">
                <h3>No assigned deliveries yet</h3>
                <p class="muted">When a restaurant owner assigns an order to you, it will appear here.</p>
            </div>
        `;
        return;
    }

    ordersBox.innerHTML = assignedOrders.map((order) => {
        const itemsHtml = order.items
            .map(([, name, price, qty]) => `<li>${qty}x ${escapeHtml(name)} — ₹${price * qty}</li>`)
            .join("");

        let actionHtml = "";
        if (order.status === "READY") {
            actionHtml = `
                <div class="order-actions">
                    <button class="btn delivery-status-btn" data-id="${order.id}" data-next="OUT_FOR_DELIVERY">
                        Pick Up &amp; Start Delivery
                    </button>
                </div>
            `;
        } else if (order.status === "OUT_FOR_DELIVERY") {
            actionHtml = `
                <div class="order-actions">
                    <button class="btn delivery-status-btn" data-id="${order.id}" data-next="DELIVERED">
                        Mark as Delivered
                    </button>
                </div>
            `;
        }

        return `
            <div class="card order-card">
                <div class="order-top">
                    <div>
                        <span class="muted">Order #${order.id} • Pickup from <strong>${escapeHtml(order.restaurant_name)}</strong></span>
                        <h3>Deliver to: ${escapeHtml(order.customer_name)}</h3>
                    </div>
                    <div class="order-badges">
                        ${badge(order.status)}
                        <span class="price">₹${order.subtotal_inr}</span>
                    </div>
                </div>

                <ul class="order-items-list">${itemsHtml}</ul>

                <div class="order-meta">
                    <p><strong>Drop-off Address:</strong> ${escapeHtml(order.delivery_address_text)}</p>
                    ${order.notes ? `<p><strong>Customer Notes:</strong> ${escapeHtml(order.notes)}</p>` : ""}
                    <p><strong>Payment Status:</strong> ${escapeHtml(order.payment_status)}</p>
                </div>

                ${actionHtml}
            </div>
        `;
    }).join("");
}

ordersBox.addEventListener("click", (e) => {
    const btn = e.target.closest(".delivery-status-btn");
    if (!btn) return;

    const orderId = Number(btn.dataset.id);
    const nextStatus = btn.dataset.next;
    const order = data.orders.find((o) => o.id === orderId && o.delivery_partner_id === user.id);
    if (!order) return;

    order.status = nextStatus;
    order.updated_at = new Date().toISOString();
    saveData();
    renderDeliveries();
    showMessage(`Order #${order.id} marked as ${nextStatus.replaceAll("_", " ")}.`);
});

renderDeliveries();
