import { apiRequest } from "../api.js";
import { dashboardFor, renderNavbar, getCurrentUser, login, normalizeRole } from "../auth.js";

// Redirect immediately if user is already logged in
const alreadyLoggedIn = getCurrentUser();
if (alreadyLoggedIn) {
    location.href = dashboardFor(alreadyLoggedIn.role);
}

renderNavbar();

function showMessage(text, isError = true) {
    const msgEl = document.querySelector(".msg");
    if (!msgEl) return;
    msgEl.textContent = text;
    msgEl.className = isError ? "msg msg-error" : "msg msg-success";
}

document.getElementById("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const submitButton = form.querySelector('button[type="submit"]');
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || !password) {
        showMessage("Please enter both email and password.");
        return;
    }

    submitButton.disabled = true;
    try {
        const response = await apiRequest("/auth/login", {
            method: "POST",
            body: { email, password },
            onLoading: () => showMessage("Connecting to server...", false),
        });
        if (!response?.access_token || !response.role || !response.user_id) {
            throw new Error("The server returned an incomplete login response.");
        }

        const responseProfile = response.user || response.profile || {};
        const user = {
            ...responseProfile,
            id: responseProfile.id ?? response.user_id,
            email: responseProfile.email || response.email || email,
            full_name: responseProfile.full_name || response.full_name || "",
            role: normalizeRole(responseProfile.role || response.role),
            restaurant_id: responseProfile.restaurant_id ?? response.restaurant_id ?? null,
        };
        login(response.access_token, user);
        location.href = dashboardFor(user.role);
    } catch (error) {
        showMessage(error.message || "Unable to log in. Please try again.");
    } finally {
        submitButton.disabled = false;
    }
});
