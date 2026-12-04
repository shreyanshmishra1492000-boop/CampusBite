const CART_KEY = "campusbite-cart";

export function getCart() {
    const saved = localStorage.getItem(CART_KEY);
    return saved ? JSON.parse(saved) : { restaurant_id: null, items: [] };
}

export function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function clearCart() {
    localStorage.removeItem(CART_KEY);
}

export function getCartCount() {
    const cart = getCart();
    return cart.items.reduce((sum, item) => sum + item.qty, 0);
}

export function addToCart(restaurantId, menuItem) {
    const cart = getCart();

    if (cart.restaurant_id && cart.restaurant_id !== restaurantId && cart.items.length > 0) {
        const confirmSwitch = confirm(
            "Your cart contains items from another restaurant. Clear your current cart and add this item instead?"
        );
        if (!confirmSwitch) return false;
        cart.items = [];
    }

    cart.restaurant_id = restaurantId;
    const existing = cart.items.find((i) => i.id === menuItem.id);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.items.push({
            id: menuItem.id,
            name: menuItem.name,
            price_INR: menuItem.price_INR,
            qty: 1
        });
    }

    saveCart(cart);
    return true;
}
export function updateItemQty(itemId, delta) {
    const cart = getCart();
    const index = cart.items.findIndex((i) => i.id === itemId);
    if (index === -1) return;

    cart.items[index].qty += delta;
    if (cart.items[index].qty <= 0) {
        cart.items.splice(index, 1);
    }
    if (cart.items.length === 0) {
        cart.restaurant_id = null;
    }

    saveCart(cart);
}

export function getCartSubtotal() {
    const cart = getCart();
    return cart.items.reduce((sum, item) => sum + item.price_INR * item.qty, 0);
}
