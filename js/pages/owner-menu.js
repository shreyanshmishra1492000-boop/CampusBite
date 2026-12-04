import { data, saveData } from "../data.js";
import { renderNavbar, requireRole } from "../auth.js";
import { escapeHtml } from "../helper.js";

const user = requireRole("owner");
renderNavbar();

const restSelect = document.getElementById("dish-restaurant");
const menuBox = document.getElementById("owner-menu-list");
const msgBox = document.getElementById("msg");

function showMessage(text, isError = false) {
    msgBox.textContent = text;
    msgBox.className = isError ? "msg msg-error" : "msg msg-success";
}

const ownedRestaurants = data.restaurants.filter((r) => r.owner_user_id === user.id);

restSelect.innerHTML = ownedRestaurants
    .map((r) => `<option value="${r.id}">${escapeHtml(r.name)}</option>`)
    .join("");

function renderOwnerMenu() {
    const ownedIds = ownedRestaurants.map((r) => r.id);
    const items = data.menuItems.filter((item) => ownedIds.includes(item.restaurant_id));

    if (items.length === 0) {
        menuBox.innerHTML = `<div class="empty">No menu items yet. Add your first dish above!</div>`;
        return;
    }

    menuBox.innerHTML = items.map((item) => {
        const rest = ownedRestaurants.find((r) => r.id === item.restaurant_id);
        return `
            <div class="card menu-card">
                <div>
                    <span class="muted">${escapeHtml(rest ? rest.name : "")}</span>
                    <div class="card-header">
                        <h3>${escapeHtml(item.name)}</h3>
                        <span class="price">₹${item.price_INR}</span>
                    </div>
                    <p class="muted">${escapeHtml(item.description)}</p>
                </div>
                <div class="menu-card-footer">
                    <span class="availability ${item.is_Available ? "in-stock" : "out-stock"}">
                        ${item.is_Available ? "Available" : "Out of Stock"}
                    </span>
                    <div style="display: flex; gap: 8px;">
                        <button class="btn btn-secondary toggle-btn" data-id="${item.id}">
                            ${item.is_Available ? "Mark Out" : "Mark In Stock"}
                        </button>
                        <button class="btn btn-danger delete-btn" data-id="${item.id}">Delete</button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

// Add new dish
document.getElementById("add-dish-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const restaurant_id = Number(restSelect.value);
    const name = document.getElementById("dish-name").value.trim();
    const price_INR = Number(document.getElementById("dish-price").value);
    const description = document.getElementById("dish-desc").value.trim();

    const nextId = data.menuItems.length > 0
        ? Math.max(...data.menuItems.map((m) => m.id)) + 1
        : 1;

    data.menuItems.push({
        id: nextId,
        restaurant_id,
        name,
        description,
        price_INR,
        is_Available: true
    });

    saveData();
    e.target.reset();
    renderOwnerMenu();
    showMessage(`Added "${name}" to the menu.`);
});

// Toggle availability or delete dish
menuBox.addEventListener("click", (e) => {
    const toggleBtn = e.target.closest(".toggle-btn");
    if (toggleBtn) {
        const id = Number(toggleBtn.dataset.id);
        const item = data.menuItems.find((m) => m.id === id);
        if (!item) return;

        item.is_Available = !item.is_Available;
        saveData();
        renderOwnerMenu();
        showMessage(`Updated availability for "${item.name}".`);
        return;
    }

    const deleteBtn = e.target.closest(".delete-btn");
    if (deleteBtn) {
        const id = Number(deleteBtn.dataset.id);
        const idx = data.menuItems.findIndex((m) => m.id === id);
        if (idx === -1) return;

        const removed = data.menuItems.splice(idx, 1)[0];
        saveData();
        renderOwnerMenu();
        showMessage(`Removed "${removed.name}" from menu.`);
    }
});

renderOwnerMenu();
