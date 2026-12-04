import { data } from "../data.js";
import { dashboardFor, renderNavbar, getCurrentUser, login } from "../auth.js";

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

document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim().toLowerCase();
    const password = document.getElementById("password").value.trim();

    if (!email || !password) {
        showMessage("Please enter both email and password.");
        return;
    }

    const user = data.users.find(
        (u) => u.email.toLowerCase() === email && u.password === password
    );

    if (!user) {
        showMessage("Invalid email or password.");
        return;
    }

    login(user);
    location.href = dashboardFor(user.role);
});
