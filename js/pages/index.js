import { data } from "../data.js";
import { renderNavbar } from "../auth.js";
import { escapeHtml, badge } from "../helper.js";

renderNavbar();

document.querySelectorAll(".nav-links a").forEach((link) => {
    if (link.getAttribute("href") === "index.html") link.classList.add("active");
});

const FALLBACK_IMG = "images/pasta.jpg";

const box = document.getElementById("restaurants");
const searchInput = document.getElementById("restaurant-search");

function restaurantMetadata(restaurant) {
    const name = restaurant.name.toLowerCase();
    let meals = ["Lunch", "Dinner"];
    let dietary = ["Quick Bites"];

    if (name.includes("snack") || name.includes("hut")) {
        meals = ["Breakfast", "Snacks"];
        dietary = ["Pure Veg", "Quick Bites"];
    } else if (name.includes("pasta")) {
        meals = ["Lunch", "Dinner"];
        dietary = ["Pure Veg", "Student Combos"];
    } else if (name.includes("burger")) {
        meals = ["Lunch", "Dinner", "Snacks"];
        dietary = ["Quick Bites", "Student Combos"];
    } else if (name.includes("royal") || name.includes("tandoor")) {
        meals = ["Lunch", "Dinner"];
        dietary = ["Pure Veg", "Student Combos"];
    } else if (name.includes("nizam") || name.includes("biryani")) {
        meals = ["Lunch", "Dinner"];
        dietary = ["Student Combos", "Quick Bites"];
    } else if (name.includes("wok") || name.includes("slice")) {
        meals = ["Lunch", "Dinner", "Snacks"];
        dietary = ["Quick Bites", "Student Combos"];
    }

    return { meals, dietary };
}

function prepTime(restaurant) {
    if (restaurant.name.toLowerCase().includes("pasta")) return "20–25 min";
    if (restaurant.name.toLowerCase().includes("burger")) return "15–20 min";
    return "10–15 min";
}

function restaurantCard(restaurant) {
    const safeName = escapeHtml(restaurant.name);
    const safeAddress = escapeHtml(restaurant.address);
    const safeImage = escapeHtml(restaurant.image || FALLBACK_IMG);
    const safeFallback = escapeHtml(FALLBACK_IMG);
    const safeId = escapeHtml(String(restaurant.id));

    return `
        <article class="card restaurant-card">
            <div class="restaurant-image-wrap">
                <img
                    src="${safeImage}"
                    alt="${safeName}"
                    class="card-img"
                    onerror="this.onerror=null;this.src='${safeFallback}'"
                >
                ${badge(restaurant.is_active ? "Open" : "Closed")}
            </div>
            <div class="card-body">
                <div class="card-header">
                    <h3>${safeName}</h3>
                    <span class="prep-time">${escapeHtml(prepTime(restaurant))}</span>
                </div>
                <p class="restaurant-address">${safeAddress}</p>
                <a class="btn restaurant-view-btn" href="menu.html?id=${safeId}">View Menu <span aria-hidden="true">→</span></a>
            </div>
        </article>
    `;
}

function renderRestaurants() {
    if (!data.restaurants.length) {
        box.innerHTML = `<p class="empty">No restaurants yet.</p>`;
        return;
    }

    const query = searchInput.value.trim().toLowerCase();
    const selectedMeals = [...document.querySelectorAll('input[name="meal"]:checked')].map((input) => input.value);
    const selectedDietary = [...document.querySelectorAll('input[name="dietary"]:checked')].map((input) => input.value);

    const filtered = data.restaurants.filter((restaurant) => {
        const metadata = restaurantMetadata(restaurant);
        const menuNames = data.menuItems
            .filter((item) => item.restaurant_id === restaurant.id)
            .map((item) => item.name)
            .join(" ");
        const searchable = `${restaurant.name} ${restaurant.address} ${menuNames}`.toLowerCase();
        const matchesSearch = !query || searchable.includes(query);
        const matchesMeal = !selectedMeals.length || selectedMeals.some((meal) => metadata.meals.includes(meal));
        const matchesDietary = !selectedDietary.length || selectedDietary.some((tag) => metadata.dietary.includes(tag));
        return matchesSearch && matchesMeal && matchesDietary;
    });

    if (!filtered.length) {
        box.innerHTML = `<p class="empty"><strong>No matches found.</strong><br><span>Try another search or clear a filter.</span></p>`;
        return;
    }

    const popular = filtered.slice(0, 2);
    const remaining = filtered.slice(2);

    box.innerHTML = `
        <section class="restaurant-section">
            <div class="section-heading">
                <div>
                    <span class="section-kicker">Crowd favourites</span>
                    <h2>Popular on Campus</h2>
                </div>
            </div>
            <div class="restaurant-grid">${popular.map(restaurantCard).join("")}</div>
        </section>
        ${remaining.length ? `
            <section class="restaurant-section">
                <div class="section-heading">
                    <div>
                        <span class="section-kicker">Explore your campus</span>
                        <h2>All Campus Restaurants</h2>
                    </div>
                </div>
                <div class="restaurant-grid">${remaining.map(restaurantCard).join("")}</div>
            </section>
        ` : ""}
    `;
}

searchInput.addEventListener("input", renderRestaurants);
document.querySelectorAll(".filter-options input").forEach((input) => {
    input.addEventListener("change", renderRestaurants);
});

const filterToggle = document.getElementById("filter-toggle");
const filterPanel = document.getElementById("filter-panel");
filterToggle.addEventListener("click", () => {
    const expanded = filterToggle.getAttribute("aria-expanded") === "true";
    filterToggle.setAttribute("aria-expanded", String(!expanded));
    filterPanel.classList.toggle("open", !expanded);
});

renderRestaurants();
