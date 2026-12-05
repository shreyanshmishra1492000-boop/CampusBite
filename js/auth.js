import { escapeHtml } from "./helper.js";
import { getCartCount } from "./cart.js";

export function normalizeRole(role) {
    return typeof role === "string" ? role.toLowerCase() : "";
}

export function login(accessToken, user) {
    const profile = {
        ...user,
        id: user.id ?? user.user_id,
        role: normalizeRole(user.role),
    };

    localStorage.setItem("access_token", accessToken);
    localStorage.setItem("user", JSON.stringify(profile));
    localStorage.setItem("userId", profile.id);
    localStorage.setItem("role", profile.role);
}

export function getCurrentUser() {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;

    try {
        const user = JSON.parse(storedUser);
        if (!user || typeof user !== "object" || !user.id || !user.role) return null;
        return { ...user, role: normalizeRole(user.role) };
    } catch {
        return null;
    }
}

export function dashboardFor(role) {
    const normalizedRole = normalizeRole(role);
    if (normalizedRole === "owner") return "owner.html";
    if (normalizedRole === "delivery") return "delivery.html";
    return "customer.html";
}

// required role
export function requireRole(role) {
    const user = getCurrentUser();
    if (!user) {
        location.href = "login.html";
        throw new Error("Not logged in");
    }
    if (user.role !== role) {
        location.href = dashboardFor(user.role);
        throw new Error("Wrong role");
    }
    return user;
}

function cartCount() {
    return getCartCount();
}

const savedTheme = localStorage.getItem("campusbite-theme") === "dark" ? "dark" : "light";
document.documentElement.dataset.theme = savedTheme;

export function applyTheme(theme) {
    const nextTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("campusbite-theme", nextTheme);
}

export function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    location.href = "index.html";
}

export function renderNavbar() {
    const nav = document.getElementById("navbar");
    if (!nav) return;
    const user = getCurrentUser();

    let links = `<a href="index.html">Restaurants</a>`;
    if (!user) {
        links += `<a href="login.html">Login</a><a href="register.html">Register</a>`;
    } else {
        if (user.role === "customer") {
            links += `<a href="customer.html">My Orders</a><a href="cart.html">Cart (<span id="cart-count">${cartCount()}</span>)</a>`;
        } else if (user.role === "owner") {
            links += `<a href="owner.html">Dashboard</a><a href="owner-menu.html">Manage Menu</a>`;
        } else if (user.role === "delivery") {
            links += `<a href="delivery.html">Deliveries</a>`;
        }
        links += `<span class="muted">Hi, ${escapeHtml(user.full_name || user.email || "there")} (${user.role})</span>
        <button class="btn btn-secondary" id="logout-btn">Logout</button>`;
    }

    nav.innerHTML = `
    <div class="container nav-inner">
        <a class="logo" href="index.html">CampusBite</a>
        <div class="nav-links">
            ${links}
            <label class="theme-toggle" title="Toggle dark mode" aria-label="Toggle dark mode">
                <span class="theme-icon theme-icon-sun" aria-hidden="true">☀</span>
                <input type="checkbox" id="theme-toggle" ${document.documentElement.dataset.theme === "dark" ? "checked" : ""}>
                <span class="theme-slider" aria-hidden="true"></span>
                <span class="theme-icon theme-icon-moon" aria-hidden="true">☾</span>
            </label>
        </div>
    </div>
    `;

    const btn = document.getElementById("logout-btn");
    if (btn) btn.onclick = logout;

    const themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
        themeToggle.addEventListener("change", () => {
            applyTheme(themeToggle.checked ? "dark" : "light");
        });
    }
}

export function updateCartCount() {
    const el = document.getElementById("cart-count");
    if (el) el.textContent = cartCount();
}
