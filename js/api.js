export const API_BASE_URL =
    window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost"
        ? "http://127.0.0.1:8000"
        : "https://campusbite-api-94g3.onrender.com";

function formatErrorDetail(detail) {
    if (Array.isArray(detail)) {
        return detail.map((error) => {
            const field = Array.isArray(error.loc) ? error.loc[error.loc.length - 1] : null;
            const message = error.msg || "Invalid value";
            const label = typeof field === "string"
                ? field.replaceAll("_", " ").replace(/^\w/, (character) => character.toUpperCase())
                : "";
            return label ? `${label}: ${message}` : message;
        }).join("\n");
    }

    return typeof detail === "string" ? detail : "The request could not be completed.";
}

export async function apiRequest(path, { method = "GET", body, headers = {}, onLoading } = {}) {
    if (onLoading) onLoading();

    const requestHeaders = new Headers(headers);
    if (body !== undefined && !requestHeaders.has("Content-Type")) {
        requestHeaders.set("Content-Type", "application/json");
    }

    const token = localStorage.getItem("access_token");
    if (token) requestHeaders.set("Authorization", `Bearer ${token}`);

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${path}`, {
            method,
            headers: requestHeaders,
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch (error) {
        if (error instanceof TypeError) {
            throw new Error("Unable to connect to the server. Please try again.");
        }
        throw error;
    }

    const responseBody = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(formatErrorDetail(responseBody?.detail));
    }
    return responseBody;
}
