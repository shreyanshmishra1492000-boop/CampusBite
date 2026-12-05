import { apiRequest } from "../api.js";
import { renderNavbar } from "../auth.js";

renderNavbar();

const form = document.getElementById("register-form");
const roleSelect = document.getElementById("role");
const restaurantFields = document.getElementById("restaurant-fields");
const restaurantName = document.getElementById("restaurant_name");
const restaurantAddress = document.getElementById("restaurant_address");
const submitButton = form.querySelector('button[type="submit"]');

function showMessage(text, isError = true) {
    const msgEl = document.getElementById("msg");
    msgEl.textContent = text;
    msgEl.className = isError ? "msg msg-error" : "msg msg-success";
}

function updateRestaurantFields() {
    const isOwner = roleSelect.value === "OWNER";
    restaurantFields.hidden = !isOwner;
    restaurantName.required = isOwner;
    restaurantAddress.required = isOwner;
}

roleSelect.addEventListener("change", updateRestaurantFields);
updateRestaurantFields();

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const role = roleSelect.value;
    const payload = {
        full_name: document.getElementById("full_name").value.trim(),
        email: document.getElementById("email").value.trim(),
        password: document.getElementById("password").value,
        role,
    };

    if (role === "OWNER") {
        payload.restaurant_name = restaurantName.value.trim();
        payload.restaurant_address = restaurantAddress.value.trim();
    }

    submitButton.disabled = true;
    try {
        await apiRequest("/auth/register", {
            method: "POST",
            body: payload,
            onLoading: () => showMessage("Connecting to server...", false),
        });
        showMessage("Account created successfully. Redirecting to login...", false);
        location.href = "login.html";
    } catch (error) {
        showMessage(error.message || "Unable to create your account. Please try again.");
    } finally {
        submitButton.disabled = false;
    }
});