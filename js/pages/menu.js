import { data } from "../data.js";
import { renderNavbar, getCurrentUser, updateCartCount } from "../auth.js";
import { escapeHtml, badge } from "../helper.js";
import { addToCart } from "../cart.js";

renderNavbar();

document.querySelectorAll(".nav-links a").forEach((link) => {
    if (link.getAttribute("href") === "index.html") link.classList.add("active");
});

const params = new URLSearchParams(location.search);
const restaurantId = Number(params.get("id"));

const headerBox = document.getElementById("restaurant-header");
const menuBox = document.getElementById("menu-list");
const msgBox = document.getElementById("msg");

function showMessage(text, isError = false) {
    msgBox.textContent = text;
    msgBox.className = isError ? "msg msg-error" : "msg msg-success";
}

const restaurant = data.restaurants.find((r) => r.id === restaurantId);

if (!restaurant) {
    headerBox.innerHTML = `<h2>Restaurant not found</h2><p class="muted">Please select a valid restaurant from the home page.</p>`;
} else {
    document.title = `${restaurant.name} Menu - CampusBite`;

    headerBox.innerHTML = `
        <div class="menu-hero">
            <div class="menu-hero-photo">
                <img
                    src="${escapeHtml(restaurant.image || "images/pasta.jpg")}"
                    alt="${escapeHtml(restaurant.name)}"
                    onerror="this.onerror=null;this.src='images/pasta.jpg'"
                >
            </div>
            <div class="menu-hero-copy">
                <span class="restaurant-eyebrow">Campus kitchen</span>
                <h1>${escapeHtml(restaurant.name)}</h1>
                <p class="menu-address">${escapeHtml(restaurant.address)}</p>
                <p class="menu-description">${escapeHtml(restaurant.description || "Fresh campus favourites, made to order and delivered with care.")}</p>
                ${badge(restaurant.is_active ? "Open Now" : "Closed")}
            </div>
            <div class="campus-special" aria-label="Campus special">
                <span>Campus</span>
                <strong>Special</strong>
                <small>Fresh & hot</small>
            </div>
        </div>
    `;

    const items = data.menuItems.filter((item) => item.restaurant_id === restaurantId);

    const menuCount = document.getElementById("menu-count");
    if (menuCount) menuCount.textContent = `${items.length} ${items.length === 1 ? "item" : "items"}`;

    if (items.length === 0) {
        menuBox.innerHTML = `<p class="empty">No dishes available on this menu yet.</p>`;
    } else {
        menuBox.innerHTML = items.map((item) => {
            const canOrder = restaurant.is_active && item.is_Available;
            const itemName = escapeHtml(item.name);
            const isVeg = typeof item.is_veg === "boolean"
                ? item.is_veg
                : !item.name.toLowerCase().includes("chicken");
            const fallbackImage = escapeHtml(restaurant.image || "images/pasta.jpg");
            const coverImage = escapeHtml(item.image_url || item.image || restaurant.image || "images/pasta.jpg");
            return `
                <article class="card menu-card">
                    <img
                        class="menu-card-img"
                        src="${coverImage}"
                        alt="${itemName}"
                        onerror="this.onerror=null;this.src='${fallbackImage}'"
                    >
                    <div class="menu-card-body">
                        <div class="menu-card-top">
                            <div class="dish-tags">
                                <span class="dish-diet ${isVeg ? "veg" : "non-veg"}" title="${isVeg ? "Vegetarian" : "Non-vegetarian"}">
                                    ${isVeg ? "Veg" : "Non-veg"}
                                </span>
                                ${item.category ? `<span class="dish-category">${escapeHtml(item.category)}</span>` : ""}
                            </div>
                            <span class="price">₹${escapeHtml(String(item.price_INR))}</span>
                        </div>
                        <h3>${itemName}</h3>
                        <p class="dish-description">${escapeHtml(item.description)}</p>
                        <div class="menu-card-footer">
                            <span class="availability ${item.is_Available ? "in-stock" : "out-stock"}">
                                ${item.is_Available ? "Available" : "Out of Stock"}
                            </span>
                            <button 
                                class="btn add-btn" 
                                data-id="${escapeHtml(String(item.id))}" 
                                ${!canOrder ? "disabled" : ""}
                            >
                                ${!restaurant.is_active ? "Restaurant Closed" : item.is_Available ? "Add to Cart" : "Unavailable"}
                            </button>
                        </div>
                    </div>
                </article>
            `;
        }).join("");

        menuBox.addEventListener("click", (e) => {
            const btn = e.target.closest(".add-btn");
            if (!btn) return;

            const user = getCurrentUser();
            if (!user) {
                showMessage("Please log in as a customer to add items to your cart.", true);
                setTimeout(() => { location.href = "login.html"; }, 1200);
                return;
            }
            if (user.role !== "customer") {
                showMessage("Only customer accounts can place food orders.", true);
                return;
            }

            const itemId = Number(btn.dataset.id);
            const selectedItem = items.find((i) => i.id === itemId);
            if (!selectedItem) return;

            const added = addToCart(restaurantId, selectedItem);
            if (added) {
                updateCartCount();
                showMessage(`Added "${selectedItem.name}" to your cart!`);
            }
        });
    }
}
