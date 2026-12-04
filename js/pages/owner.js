import { data, saveData } from "../data.js";
import { renderNavbar, requireRole } from "../auth.js";
import { escapeHtml, badge } from "../helper.js";

const user = requireRole("owner");
renderNavbar();

const ordersBox = document.getElementById("owner-orders");
const msgBox = document.getElementById("msg");

function showMessage(text, isError = false) {
    msgBox.textContent = text;
    msgBox.className = isError ? "msg msg-error" : "msg msg-success";
}

function renderOwnerOrders() {
    const ownedRestaurants = data.restaurants.filter((r) => r.owner_user_id === user.id);
    const ownedIds = ownedRestaurants.map((r) => r.id);

    const incomingOrders = data.orders
        .filter((o) => ownedIds.includes(o.restaurant_id))
        .sort((a, b) => new Date(b.placed_at) - new Date(a.placed_at));

    const deliveryPartners = data.users.filter((u) => u.role === "delivery");

    if (incomingOrders.length === 0) {
        ordersBox.innerHTML = `<div class="empty"><h3>No incoming orders yet</h3></div>`;
        return;
    }

    ordersBox.innerHTML = incomingOrders.map((order) => {
        const itemsHtml = order.items
            .map(([, name, price, qty]) => `<li>${qty}x ${escapeHtml(name)} — ₹${price * qty}</li>`)
            .join("");

        let controlsHtml = "";

        // 1. Order status progression (PLACED -> PREPARING -> READY)
        if (order.status === "PLACED") {
            controlsHtml += `
                <div class="order-actions">
                    <button class="btn status-btn" data-id="${order.id}" data-next="PREPARING">Accept &amp; Start Preparing</button>
                </div>
            `;
        } else if (order.status === "PREPARING") {
            controlsHtml += `
                <div class="order-actions">
                    <button class="btn status-btn" data-id="${order.id}" data-next="READY">Mark as Ready for Pickup</button>
                </div>
            `;
        }

        // 2. Assign Delivery Partner when order is READY (or already assigned)
        if (order.status === "READY" && !order.delivery_partner_id) {
            const partnerOptions = deliveryPartners
                .map((dp) => `<option value="${dp.id}">${escapeHtml(dp.full_name)}</option>`)
                .join("");

            controlsHtml += `
                <form class="inline-form assign-form" data-id="${order.id}">
                    <strong>Assign Delivery Partner</strong>
                    <div class="inline-row">
                        <select name="partnerId" required>
                            ${partnerOptions}
                        </select>
                        <button type="submit" class="btn">Assign Partner</button>
                    </div>
                </form>
            `;
        }

        // 3. Approve or Reject Return / Refund Requests
        if (order.return_status === "requested") {
            controlsHtml += `
                <form class="inline-form return-review-form" data-id="${order.id}">
                    <strong>Return / Refund Requested</strong>
                    <p class="muted" style="margin: 4px 0 8px;">Customer Reason: "${escapeHtml(order.return_reason || "")}"</p>
                    <div class="inline-row">
                        <input type="text" name="note" placeholder="Optional note to customer (e.g., Refund approved)">
                        <button type="submit" name="decision" value="approved" class="btn">Approve Refund</button>
                        <button type="submit" name="decision" value="rejected" class="btn btn-danger">Reject</button>
                    </div>
                </form>
            `;
        } else if (order.return_status && order.return_status !== "none") {
            controlsHtml += `
                <div class="return-box">
                    <strong>Return / Refund:</strong> ${badge(order.return_status.toUpperCase())}
                    <p class="muted" style="margin: 4px 0 0;">Reason: ${escapeHtml(order.return_reason || "")}</p>
                    ${order.return_admin_note ? `<p class="muted">Your Note: ${escapeHtml(order.return_admin_note)}</p>` : ""}
                </div>
            `;
        }

        return `
            <div class="card order-card">
                <div class="order-top">
                    <div>
                        <span class="muted">Order #${order.id} • ${escapeHtml(order.restaurant_name)}</span>
                        <h3>Customer: ${escapeHtml(order.customer_name)}</h3>
                    </div>
                    <div class="order-badges">
                        ${badge(order.status)}
                        <span class="price">₹${order.subtotal_inr}</span>
                    </div>
                </div>

                <ul class="order-items-list">${itemsHtml}</ul>

                <div class="order-meta">
                    <p><strong>Address:</strong> ${escapeHtml(order.delivery_address_text)}</p>
                    ${order.notes ? `<p><strong>Notes:</strong> ${escapeHtml(order.notes)}</p>` : ""}
                    <p><strong>Delivery Partner:</strong> ${order.delivery_partner_name ? escapeHtml(order.delivery_partner_name) : "Unassigned"}</p>
                </div>

                ${controlsHtml}
            </div>
        `;
    }).join("");
}

// Handle status changes (PLACED -> PREPARING -> READY)
ordersBox.addEventListener("click", (e) => {
    const btn = e.target.closest(".status-btn");
    if (!btn) return;

    const orderId = Number(btn.dataset.id);
    const nextStatus = btn.dataset.next;
    const order = data.orders.find((o) => o.id === orderId);
    if (!order) return;

    order.status = nextStatus;
    order.updated_at = new Date().toISOString();
    saveData();
    renderOwnerOrders();
    showMessage(`Order #${order.id} updated to ${nextStatus}.`);
});

// Handle assigning delivery partner & return decisions
ordersBox.addEventListener("submit", (e) => {
    e.preventDefault();

    if (e.target.classList.contains("assign-form")) {
        const orderId = Number(e.target.dataset.id);
        const partnerId = Number(e.target.partnerId.value);
        const order = data.orders.find((o) => o.id === orderId);
        const partner = data.users.find((u) => u.id === partnerId);
        if (!order || !partner) return;

        order.delivery_partner_id = partner.id;
        order.delivery_partner_name = partner.full_name;
        order.updated_at = new Date().toISOString();
        saveData();
        renderOwnerOrders();
        showMessage(`Assigned ${partner.full_name} to Order #${order.id}.`);
    }

    if (e.target.classList.contains("return-review-form")) {
        const orderId = Number(e.target.dataset.id);
        const decision = e.submitter?.value || "approved";
        const note = e.target.note.value.trim() || null;
        const order = data.orders.find((o) => o.id === orderId);
        if (!order) return;

        order.return_status = decision;
        order.return_admin_note = note;
        order.updated_at = new Date().toISOString();
        saveData();
        renderOwnerOrders();
        showMessage(`Return request for Order #${order.id} marked as ${decision.toUpperCase()}.`);
    }
});

renderOwnerOrders();
