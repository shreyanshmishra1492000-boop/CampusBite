const storage_key = "campusbite-data";

function minutesAgo(mins) {
    return new Date(Date.now() - mins * 60000).toISOString();
}

const Dummy_Data = {
    users: [
        { id: 1, email: "owner@campusbite.com", password: "password@12345", full_name: "Shreyansh Mishra", role: "owner", restaurant_id: 1 },
        { id: 2, email: "customer@campusbite.com", password: "password@12345", full_name: "Yuvraj Singh", role: "customer", restaurant_id: null },
        { id: 3, email: "krishna@campusbite.com", password: "password@12345", full_name: "Krishna Bajpai", role: "customer", restaurant_id: null },
        { id: 4, email: "delivery@campusbite.com", password: "password@12345", full_name: "Kiran Delivery", role: "delivery", restaurant_id: null }
    ],
    restaurants: [
        {
            id: 1,
            name: "Pasta Point",
            address: "Block A, Sharda Complex",
            is_active: true,
            owner_user_id: 1,
            image: "images/pasta.jpg"
        },
        {
            id: 2,
            name: "Burger Mania",
            address: "48A Ashok Enclave",
            is_active: true,
            owner_user_id: 1,
            image: "images/burger.jpg"
        },
        {
            id: 3,
            name: "Snack Hut",
            address: "106/112 P. Road",
            is_active: true,
            owner_user_id: 1,
            image: "images/snacks.jpg"
        },
        {
            id: 4,
            name: "Royal Tandoor & Curry House",
            address: "Gate 2 Food Court, North Campus",
            is_active: true,
            owner_user_id: 1,
            image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80"
        },
        {
            id: 5,
            name: "Nizam's Biryani & Kebab",
            address: "14 Hostel Road, Central Plaza",
            is_active: true,
            owner_user_id: 1,
            image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80"
        },
        {
            id: 6,
            name: "Wok & Slice Bistro",
            address: "Student Activity Center, Block C",
            is_active: true,
            owner_user_id: 1,
            image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
        }
    ],
    menuItems: [
        { id: 8, restaurant_id: 1, name: "White Sauce Pasta", description: "Creamy pasta", price_INR: 150, is_Available: true, is_veg: true, category: "Pasta", image_url: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85" },
        { id: 9, restaurant_id: 1, name: "Red Sauce Pasta", description: "Classic tomato pasta", price_INR: 160, is_Available: true, is_veg: true, category: "Pasta", image_url: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=85" },
        { id: 10, restaurant_id: 1, name: "Garlic Bread", description: "Toasted garlic bread", price_INR: 100, is_Available: true, is_veg: true, category: "Starters", image_url: "images/garlic-bread.jpg" },
        { id: 11, restaurant_id: 2, name: "Cheese Burger", description: "Burger with cheese", price_INR: 120, is_Available: true, is_veg: true, category: "Burgers", image_url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85" },
        { id: 12, restaurant_id: 2, name: "French Fries", description: "Crispy fries", price_INR: 60, is_Available: true, is_veg: true, category: "Starters", image_url: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85" },
        { id: 13, restaurant_id: 2, name: "Chicken Burger", description: "Classic chicken burger", price_INR: 150, is_Available: true, is_veg: false, category: "Burgers", image_url: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=85" },
        { id: 14, restaurant_id: 3, name: "Veg Sandwich", description: "Fresh vegetable sandwich", price_INR: 60, is_Available: true, is_veg: true, category: "Snacks", image_url: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85" },
        { id: 15, restaurant_id: 3, name: "Cold Coffee", description: "Chilled coffee", price_INR: 40, is_Available: true, is_veg: true, category: "Beverages", image_url: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85" },
        { id: 16, restaurant_id: 4, name: "Paneer Lababdar", description: "Paneer cubes in a rich tomato and cashew gravy", price_INR: 220, is_Available: true, is_veg: true, category: "Paneer Curries", image_url: "images/paneer-lababdar.jpg" },
        { id: 17, restaurant_id: 4, name: "Paneer Do Pyaza", description: "Paneer cooked with twice the onions and aromatic spices", price_INR: 210, is_Available: true, is_veg: true, category: "Paneer Curries", image_url: "images/paneer-dopyaja.jpg" },
        { id: 18, restaurant_id: 4, name: "Paneer Hyderabadi", description: "Paneer in a fragrant Hyderabadi-style spiced gravy", price_INR: 230, is_Available: true, is_veg: true, category: "Paneer Curries", image_url: "https://images.pexels.com/photos/12737916/pexels-photo-12737916.jpeg?auto=compress&cs=tinysrgb&w=800" },
        { id: 19, restaurant_id: 4, name: "Veg Kolhapuri", description: "Mixed vegetables in a fiery Kolhapuri masala", price_INR: 190, is_Available: true, is_veg: true, category: "Vegetable Curries", image_url: "https://images.pexels.com/photos/2474661/pexels-photo-2474661.jpeg?auto=compress&cs=tinysrgb&w=800" },
        { id: 20, restaurant_id: 4, name: "Punjabi Dal Makhani", description: "Slow-cooked black lentils finished with butter", price_INR: 180, is_Available: true, is_veg: true, category: "Dal", image_url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80" },
        { id: 21, restaurant_id: 4, name: "Paneer Handi", description: "Paneer simmered with peppers in a handi-style gravy", price_INR: 225, is_Available: true, is_veg: true, category: "Paneer Curries", image_url: "https://images.pexels.com/photos/7625056/pexels-photo-7625056.jpeg?auto=compress&cs=tinysrgb&w=800" },
        { id: 22, restaurant_id: 4, name: "Paneer Butter Masala", description: "Paneer in creamy tomato butter masala", price_INR: 220, is_Available: true, is_veg: true, category: "Paneer Curries", image_url: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80" },
        { id: 23, restaurant_id: 4, name: "Butter Chicken", description: "Tender chicken in creamy tomato and butter gravy", price_INR: 260, is_Available: true, is_veg: false, category: "Chicken Curries", image_url: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80" },
        { id: 24, restaurant_id: 4, name: "Malai Chicken", description: "Creamy, mildly spiced chicken cooked in a silky sauce", price_INR: 270, is_Available: true, is_veg: false, category: "Chicken Curries", image_url: "images/malai-chicken.jpg" },
        { id: 25, restaurant_id: 4, name: "Chicken Kolhapuri", description: "Chicken in a bold, spicy Kolhapuri masala", price_INR: 250, is_Available: true, is_veg: false, category: "Chicken Curries", image_url: "https://images.pexels.com/photos/7353380/pexels-photo-7353380.jpeg?auto=compress&cs=tinysrgb&w=800" },
        { id: 26, restaurant_id: 4, name: "Chicken Hyderabadi", description: "Chicken cooked in a rich aromatic Hyderabadi gravy", price_INR: 260, is_Available: true, is_veg: false, category: "Chicken Curries", image_url: "images/chicken-hyderabadi.jpg" },
        { id: 27, restaurant_id: 4, name: "Punjabi Style Butter Chicken", description: "Classic Punjabi butter chicken with a creamy finish", price_INR: 280, is_Available: true, is_veg: false, category: "Chicken Curries", image_url: "https://images.pexels.com/photos/2679501/pexels-photo-2679501.jpeg?auto=compress&cs=tinysrgb&w=800" },
        { id: 28, restaurant_id: 4, name: "Crispy Sweet Babycorn", description: "Crispy babycorn tossed in a sweet chilli glaze", price_INR: 160, is_Available: true, is_veg: true, category: "Starters", image_url: "https://images.unsplash.com/photo-1598514982901-ae62764ae75e?auto=format&fit=crop&w=900&q=85" },
        { id: 29, restaurant_id: 4, name: "Barbeque Chicken", description: "Smoky barbeque chicken grilled to perfection", price_INR: 240, is_Available: true, is_veg: false, category: "Starters", image_url: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=900&q=85" },
        { id: 30, restaurant_id: 4, name: "Chicken Lollipop", description: "Crunchy spicy chicken lollipops with a chilli glaze", price_INR: 220, is_Available: true, is_veg: false, category: "Starters", image_url: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=85" },
        { id: 31, restaurant_id: 4, name: "Paneer Tikka", description: "Charred paneer cubes marinated in yoghurt and spices", price_INR: 210, is_Available: true, is_veg: true, category: "Starters", image_url: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=85" },
        { id: 32, restaurant_id: 4, name: "Chicken Tangdi Kebab", description: "Juicy chicken drumsticks roasted in a spiced marinade", price_INR: 250, is_Available: true, is_veg: false, category: "Starters", image_url: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=900&q=85" },
        { id: 33, restaurant_id: 4, name: "Tawa Roti", description: "Whole-wheat flatbread cooked on a hot tawa", price_INR: 20, is_Available: true, is_veg: true, category: "Indian Breads", image_url: "https://images.pexels.com/photos/9797029/pexels-photo-9797029.jpeg?auto=compress&cs=tinysrgb&w=800" },
        { id: 34, restaurant_id: 4, name: "Rumali Roti", description: "Thin, soft handkerchief-style Indian bread", price_INR: 30, is_Available: true, is_veg: true, category: "Indian Breads", image_url: "images/rumali roti.jpg" },
        { id: 35, restaurant_id: 4, name: "Butter Naan", description: "Leavened tandoor bread brushed with butter", price_INR: 45, is_Available: true, is_veg: true, category: "Indian Breads", image_url: "https://images.pexels.com/photos/1117862/pexels-photo-1117862.jpeg?auto=compress&cs=tinysrgb&w=800" },
        { id: 36, restaurant_id: 4, name: "Amritsari Kulcha", description: "Stuffed, crisp kulcha from Amritsar", price_INR: 60, is_Available: true, is_veg: true, category: "Indian Breads", image_url: "images/amritsari kulcha.jpg" },
        { id: 37, restaurant_id: 4, name: "Paneer Kulcha", description: "Kulcha stuffed with spiced paneer", price_INR: 75, is_Available: true, is_veg: true, category: "Indian Breads", image_url: "images/paneer-kulcha.jpg" },
        { id: 38, restaurant_id: 5, name: "Hyderabadi Dum Biryani", description: "Long-grain basmati rice and chicken dum-cooked with spices", price_INR: 250, is_Available: true, is_veg: false, category: "Biryanis", image_url: "images/hyderabadi-dum-biryani.jpg" },
        { id: 39, restaurant_id: 5, name: "Paneer Dum Biryani", description: "Paneer and basmati rice slow-cooked with aromatic herbs", price_INR: 210, is_Available: true, is_veg: true, category: "Biryanis", image_url: "images/paneer-dum-biryani.jpg" },
        { id: 40, restaurant_id: 5, name: "Classic Chicken Biryani", description: "Fragrant chicken biryani layered with saffron rice", price_INR: 240, is_Available: true, is_veg: false, category: "Biryanis", image_url: "images/classic-chicken-biryani.jpg" },
        { id: 41, restaurant_id: 5, name: "Mushroom Tikka Biryani", description: "Smoky mushroom tikka layered with spiced basmati rice", price_INR: 200, is_Available: true, is_veg: true, category: "Biryanis", image_url: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80" },
        { id: 42, restaurant_id: 5, name: "Paneer Tikka Roll", description: "Paneer tikka wrapped with fresh salad and mint sauce", price_INR: 130, is_Available: true, is_veg: true, category: "Campus Rolls", image_url: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80" },
        { id: 43, restaurant_id: 5, name: "Double Chicken Roll", description: "Double chicken filling in a soft toasted roll", price_INR: 150, is_Available: true, is_veg: false, category: "Campus Rolls", image_url: "images/double-chicken-roll.avif" },
        { id: 44, restaurant_id: 5, name: "Tandoori Soya Chaap Roll", description: "Tandoori soya chaap with onions and chutney in a roll", price_INR: 120, is_Available: true, is_veg: true, category: "Campus Rolls", image_url: "images/tandoori-soya-chaap-roll.jpg" },
        { id: 45, restaurant_id: 5, name: "Coke (Can)", description: "Chilled Coca-Cola 300 ml can", price_INR: 40, is_Available: true, is_veg: true, category: "Beverages", image_url: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80" },
        { id: 46, restaurant_id: 5, name: "Pepsi (Can)", description: "Chilled Pepsi 300 ml can", price_INR: 40, is_Available: true, is_veg: true, category: "Beverages", image_url: "images/pepsi-can.avif" },
        { id: 47, restaurant_id: 5, name: "Mirinda (Can)", description: "Chilled orange Mirinda 300 ml can", price_INR: 40, is_Available: true, is_veg: true, category: "Beverages", image_url: "images/mirinda-can.jpg" },
        { id: 48, restaurant_id: 5, name: "Iced Matcha Latte", description: "Creamy iced matcha latte", price_INR: 130, is_Available: true, is_veg: true, category: "Beverages", image_url: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=800&q=80" },
        { id: 49, restaurant_id: 5, name: "Hot Filter Coffee", description: "Fresh South Indian-style filter coffee", price_INR: 50, is_Available: true, is_veg: true, category: "Beverages", image_url: "images/filter-coffee.jpg" },
        { id: 50, restaurant_id: 5, name: "Masala Hot Chai", description: "Hot tea brewed with milk and Indian spices", price_INR: 30, is_Available: true, is_veg: true, category: "Beverages", image_url: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80" },
        { id: 51, restaurant_id: 6, name: "Farmhouse Veg Pizza", description: "Pizza topped with paneer, peppers, onions and mushrooms", price_INR: 240, is_Available: true, is_veg: true, category: "Pizzas", image_url: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80" },
        { id: 52, restaurant_id: 6, name: "Paneer Tikka Pizza", description: "Tandoori paneer tikka with onions and mozzarella", price_INR: 270, is_Available: true, is_veg: true, category: "Pizzas", image_url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80" },
        { id: 53, restaurant_id: 6, name: "BBQ Chicken Pizza", description: "Chicken, barbecue sauce and cheese on a crisp base", price_INR: 290, is_Available: true, is_veg: false, category: "Pizzas", image_url: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80" },
        { id: 54, restaurant_id: 6, name: "Pepperoni & Chicken Feast Pizza", description: "Chicken pepperoni and roasted chicken with extra cheese", price_INR: 310, is_Available: true, is_veg: false, category: "Pizzas", image_url: "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=800&q=80" },
        { id: 55, restaurant_id: 6, name: "Veg Schezwan Fried Rice", description: "Schezwan-style fried rice with crisp vegetables", price_INR: 150, is_Available: true, is_veg: true, category: "Fried Rice", image_url: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80" },
        { id: 56, restaurant_id: 6, name: "Chicken Fried Rice", description: "Wok-tossed rice with chicken and fresh vegetables", price_INR: 180, is_Available: true, is_veg: false, category: "Fried Rice", image_url: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80" },
        { id: 57, restaurant_id: 6, name: "Veg Hakka Noodles", description: "Hakka noodles stir-fried with vegetables", price_INR: 140, is_Available: true, is_veg: true, category: "Noodles", image_url: "https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80" },
        { id: 58, restaurant_id: 6, name: "Chicken Chilli Garlic Noodles", description: "Chicken noodles with chilli, garlic and vegetables", price_INR: 170, is_Available: true, is_veg: false, category: "Noodles", image_url: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80" }
    ],
    orders: [
        {
            id: 1, customer_id: 2, customer_name: "Yuvraj Singh", restaurant_id: 1, restaurant_name: "Pasta Point", delivery_partner_id: 4, delivery_partner_name: "Kiran Delivery", status: "DELIVERED",
            delivery_address_text: "Hostel 3, Room 204", notes: null, subtotal_inr: 250, payment_status: "mock_paid", return_status: "none", return_reason: null, return_admin_note: null, placed_at: minutesAgo(150),
            updated_at: minutesAgo(120), items: [
                [1, "White Sauce Pasta", 150, 1],
                [2, "Garlic Bread", 100, 1]
            ],
            review: null
        },
        {
            id: 2, customer_id: 3, customer_name: "Krishna Bajpai", restaurant_id: 2, restaurant_name: "Burger Mania", delivery_partner_id: null, delivery_partner_name: null, status: "READY",
            delivery_address_text: "Hostel 2, Room 105", notes: "Extra cheese please", subtotal_inr: 180, payment_status: "mock_paid", return_status: "none", return_reason: null, return_admin_note: null, placed_at: minutesAgo(40),
            updated_at: minutesAgo(10), items: [
                [3, "Cheese Burger", 120, 1],
                [4, "French Fries", 60, 1]
            ],
            review: null
        },
        {
            id: 3, customer_id: 2, customer_name: "Yuvraj Singh", restaurant_id: 3, restaurant_name: "Snack Hut", delivery_partner_id: null, delivery_partner_name: null, status: "PLACED", delivery_address_text: "Library, 2nd Floor",
            notes: null, subtotal_inr: 90, payment_status: "mock_paid", return_status: "none", return_reason: null, return_admin_note: null, placed_at: minutesAgo(20),
            updated_at: minutesAgo(20), items: [
                [5, "Veg Sandwich", 60, 1],
                [6, "Cold Coffee", 30, 1]
            ],
            review: null
        },
        {
            id: 4, customer_id: 3, customer_name: "Krishna Bajpai", restaurant_id: 1, restaurant_name: "Pasta Point", delivery_partner_id: 4, delivery_partner_name: "Kiran Delivery", status: "DELIVERED",
            delivery_address_text: "Hostel 1, Room 302", notes: "Less spicy", subtotal_inr: 200, payment_status: "mock_paid", return_status: "none", return_reason: null, return_admin_note: null, placed_at: minutesAgo(300),
            updated_at: minutesAgo(260), items: [
                [7, "Red Sauce Pasta", 160, 1],
                [8, "Cold Coffee", 40, 1]
            ],
            review: {
                rating: 5,
                comment: "Great food and service!"
            }
        },
        {
            id: 5, customer_id: 2, customer_name: "Yuvraj Singh", restaurant_id: 2, restaurant_name: "Burger Mania", delivery_partner_id: null, delivery_partner_name: null, status: "CANCELLED",
            delivery_address_text: "Block A, Room 101", notes: null, subtotal_inr: 150, payment_status: "none", return_status: "none", return_reason: null, return_admin_note: null, placed_at: minutesAgo(60),
            updated_at: minutesAgo(50), items: [
                [9, "Chicken Burger", 150, 1]
            ],
            review: null
        }
    ]
};

const saved = localStorage.getItem(storage_key);
const savedData = saved ? JSON.parse(saved) : null;

function mergeById(savedItems, defaultItems) {
    const itemsById = new Map((savedItems || []).map((item) => [item.id, item]));
    defaultItems.forEach((item) => {
        itemsById.set(item.id, { ...item, ...(itemsById.get(item.id) || {}) });
    });
    return [...itemsById.values()];
}

export const data = savedData ? {
    ...Dummy_Data,
    ...savedData,
    restaurants: mergeById(savedData.restaurants, Dummy_Data.restaurants),
    menuItems: mergeById(savedData.menuItems, Dummy_Data.menuItems)
} : Dummy_Data;

export function saveData() {
    localStorage.setItem(storage_key, JSON.stringify(data));
}
