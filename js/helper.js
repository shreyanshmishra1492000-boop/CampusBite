export function escapeHtml(s) {
    if (s === null || s === undefined) return "";
    return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

export function badge(value) {
    const v = escapeHtml(value);
    const isDanger = /closed|out of stock|cancel/i.test(String(value));
    return `<span class="badge${isDanger ? " badge-danger" : ""}">${v}</span>`;
}

export function  showMessage(){
    //
}