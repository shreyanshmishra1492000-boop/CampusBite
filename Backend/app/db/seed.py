from sqlalchemy import inspect, select, text

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.enums import UserRole
from app.models.restaurant import MenuItem, Restaurant
from app.models.user import User


def seed():
    db = SessionLocal()
    try:
        inspector = inspect(db.bind)
        if "restaurants" in inspector.get_table_names():
            restaurant_columns = {column["name"] for column in inspector.get_columns("restaurants")}
            if "image_url" not in restaurant_columns:
                db.execute(text("ALTER TABLE restaurants ADD COLUMN image_url VARCHAR(2048)"))
        if "menu_items" in inspector.get_table_names():
            menu_columns = {column["name"] for column in inspector.get_columns("menu_items")}
            if "image_url" not in menu_columns:
                db.execute(text("ALTER TABLE menu_items ADD COLUMN image_url VARCHAR(2048)"))
            if "is_veg" not in menu_columns:
                boolean_default = "TRUE" if db.bind.dialect.name == "postgresql" else "1"
                db.execute(text(
                    f"ALTER TABLE menu_items ADD COLUMN is_veg BOOLEAN NOT NULL DEFAULT {boolean_default}"
                ))
            if "category" not in menu_columns:
                db.execute(text("ALTER TABLE menu_items ADD COLUMN category VARCHAR(100)"))
        db.commit()
        owner = db.scalar(select(User).where(User.email == "owner@campusbite.com"))
        if not owner:
            owner = User(
                email="owner@campusbite.com",
                password_hash=hash_password("password@12345"),
                full_name="Shreyansh Mishra",
                role=UserRole.OWNER,
            )
            db.add(owner)
            db.flush()

        if not db.scalar(select(User).where(User.email == "customer@campusbite.com")):
            db.add(User(
                email="customer@campusbite.com",
                password_hash=hash_password("password@12345"),
                full_name="Yuvraj Singh",
                role=UserRole.CUSTOMER,
            ))
        if not db.scalar(select(User).where(User.email == "delivery@campusbite.com")):
            db.add(User(
                email="delivery@campusbite.com",
                password_hash=hash_password("password@12345"),
                full_name="Kiran Delivery",
                role=UserRole.DELIVERY,
            ))

        restaurant_specs = [
            (1, "Pasta Point", "Block A, Sharda Complex", "images/pasta.jpg"),
            (2, "Burger Mania", "48A Ashok Enclave", "images/burger.jpg"),
            (3, "Snack Hut", "106/112 P. Road", "images/snacks.jpg"),
            (4, "Royal Tandoor & Curry House", "Gate 2 Food Court, North Campus",
             "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80"),
            (5, "Nizam's Biryani & Kebab", "14 Hostel Road, Central Plaza",
             "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80"),
            (6, "Wok & Slice Bistro", "Student Activity Center, Block C",
             "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"),
        ]
        restaurants = {}
        for restaurant_id, name, address, image_url in restaurant_specs:
            restaurant = db.scalar(select(Restaurant).where(Restaurant.name == name))
            if not restaurant:
                restaurant = Restaurant(
                    name=name,
                    address_text=address,
                    is_active=True,
                    owner_user_id=owner.id,
                    image_url=image_url,
                )
                db.add(restaurant)
                db.flush()
            else:
                restaurant.address_text = address
                restaurant.is_active = True
                restaurant.owner_user_id = owner.id
                restaurant.image_url = image_url
            restaurants[restaurant_id] = restaurant
        owner.restaurant_id = restaurants[1].id
        existing_menu = set(db.scalars(select(MenuItem.name)).all())
        existing_items = [
            (1, "White Sauce Pasta", "Creamy pasta", 150, True, "Pasta", "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=85"),
            (1, "Red Sauce Pasta", "Classic tomato pasta", 160, True, "Pasta", "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=85"),
            (1, "Garlic Bread", "Toasted garlic bread", 100, True, "Starters", "https://images.unsplash.com/photo-1573140401552-3fab0b556e87?auto=format&fit=crop&w=900&q=85"),
            (2, "Cheese Burger", "Burger with cheese", 120, True, "Burgers", "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85"),
            (2, "French Fries", "Crispy fries", 60, True, "Starters", "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=900&q=85"),
            (2, "Chicken Burger", "Classic chicken burger", 150, False, "Burgers", "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=900&q=85"),
            (3, "Veg Sandwich", "Fresh vegetable sandwich", 60, True, "Snacks", "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85"),
            (3, "Cold Coffee", "Chilled coffee", 40, True, "Beverages", "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85"),
        ]
        for restaurant_id, name, description, price, is_veg, category, image_url in existing_items:
            if name not in existing_menu:
                db.add(MenuItem(
                    restaurant_id=restaurants[restaurant_id].id,
                    name=name,
                    description=description,
                    price_inr=price,
                    is_available=True,
                    is_veg=is_veg,
                    category=category,
                    image_url=image_url,
                ))

        curry = "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=85"
        bread = "https://images.unsplash.com/photo-1573140401552-3fab0b556e87?auto=format&fit=crop&w=900&q=85"
        biryani = "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=85"
        roll = "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=900&q=85"
        pizza = "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85"

        restaurant4_items = [
            ("Paneer Lababdar", "Paneer cubes in a rich tomato and cashew gravy", 220, True, "Paneer Curries", curry),
            ("Paneer Do Pyaza", "Paneer cooked with twice the onions and aromatic spices", 210, True, "Paneer Curries", curry),
            ("Paneer Hyderabadi", "Paneer in a fragrant Hyderabadi-style spiced gravy", 230, True, "Paneer Curries", curry),
            ("Veg Kolhapuri", "Mixed vegetables in a fiery Kolhapuri masala", 190, True, "Vegetable Curries", curry),
            ("Punjabi Dal Makhani", "Slow-cooked black lentils finished with butter", 180, True, "Dal", "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85"),
            ("Paneer Handi", "Paneer simmered with peppers in a handi-style gravy", 225, True, "Paneer Curries", curry),
            ("Paneer Butter Masala", "Paneer in creamy tomato butter masala", 220, True, "Paneer Curries", curry),
            ("Butter Chicken", "Tender chicken in creamy tomato and butter gravy", 260, False, "Chicken Curries", "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85"),
            ("Malai Chicken", "Creamy, mildly spiced chicken cooked in a silky sauce", 270, False, "Chicken Curries", "https://images.unsplash.com/photo-1617692855027-33b14f061079?auto=format&fit=crop&w=900&q=85"),
            ("Chicken Kolhapuri", "Chicken in a bold, spicy Kolhapuri masala", 250, False, "Chicken Curries", curry),
            ("Chicken Hyderabadi", "Chicken cooked in a rich aromatic Hyderabadi gravy", 260, False, "Chicken Curries", curry),
            ("Punjabi Style Butter Chicken", "Classic Punjabi butter chicken with a creamy finish", 280, False, "Chicken Curries", "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85"),
            ("Crispy Sweet Babycorn", "Crispy babycorn tossed in a sweet chilli glaze", 160, True, "Starters", curry),
            ("Barbeque Chicken", "Smoky barbeque chicken grilled to perfection", 240, False, "Starters", "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=900&q=85"),
            ("Chicken Lollipop", "Crunchy spicy chicken lollipops with a chilli glaze", 220, False, "Starters", "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=900&q=85"),
            ("Paneer Tikka", "Charred paneer cubes marinated in yoghurt and spices", 210, True, "Starters", "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=85"),
            ("Chicken Tangdi Kebab", "Juicy chicken drumsticks roasted in a spiced marinade", 250, False, "Starters", "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=900&q=85"),
            ("Tawa Roti", "Whole-wheat flatbread cooked on a hot tawa", 20, True, "Indian Breads", bread),
            ("Rumali Roti", "Thin, soft handkerchief-style Indian bread", 30, True, "Indian Breads", bread),
            ("Butter Naan", "Leavened tandoor bread brushed with butter", 45, True, "Indian Breads", bread),
            ("Amritsari Kulcha", "Stuffed, crisp kulcha from Amritsar", 60, True, "Indian Breads", bread),
            ("Paneer Kulcha", "Kulcha stuffed with spiced paneer", 75, True, "Indian Breads", bread),
        ]
        restaurant5_items = [
            ("Hyderabadi Dum Biryani", "Long-grain basmati rice and chicken dum-cooked with spices", 250, False, "Biryanis", biryani),
            ("Paneer Dum Biryani", "Paneer and basmati rice slow-cooked with aromatic herbs", 210, True, "Biryanis", biryani),
            ("Classic Chicken Biryani", "Fragrant chicken biryani layered with saffron rice", 240, False, "Biryanis", biryani),
            ("Mushroom Tikka Biryani", "Smoky mushroom tikka layered with spiced basmati rice", 200, True, "Biryanis", biryani),
            ("Paneer Tikka Roll", "Paneer tikka wrapped with fresh salad and mint sauce", 130, True, "Campus Rolls", roll),
            ("Double Chicken Roll", "Double chicken filling in a soft toasted roll", 150, False, "Campus Rolls", roll),
            ("Tandoori Soya Chaap Roll", "Tandoori soya chaap with onions and chutney in a roll", 120, True, "Campus Rolls", roll),
            ("Coke (Can)", "Chilled Coca-Cola 300 ml can", 40, True, "Beverages", "https://images.unsplash.com/photo-1629203849820-fdd70d49c38e?auto=format&fit=crop&w=900&q=85"),
            ("Pepsi (Can)", "Chilled Pepsi 300 ml can", 40, True, "Beverages", "https://images.unsplash.com/photo-1624517452488-04869289c4ca?auto=format&fit=crop&w=900&q=85"),
            ("Mirinda (Can)", "Chilled orange Mirinda 300 ml can", 40, True, "Beverages", "https://images.unsplash.com/photo-1581006852262-e4307cf6283a?auto=format&fit=crop&w=900&q=85"),
            ("Iced Matcha Latte", "Creamy iced matcha latte", 130, True, "Beverages", "https://images.unsplash.com/photo-1515823662972-da6a2e4d3002?auto=format&fit=crop&w=900&q=85"),
            ("Hot Filter Coffee", "Fresh South Indian-style filter coffee", 50, True, "Beverages", "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85"),
            ("Masala Hot Chai", "Hot tea brewed with milk and Indian spices", 30, True, "Beverages", "https://images.unsplash.com/photo-1571934811356-5cc061b6821f?auto=format&fit=crop&w=900&q=85"),
        ]
        restaurant6_items = [
            ("Farmhouse Veg Pizza", "Pizza topped with paneer, peppers, onions and mushrooms", 240, True, "Pizzas", "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=85"),
            ("Paneer Tikka Pizza", "Tandoori paneer tikka with onions and mozzarella", 270, True, "Pizzas", "https://images.unsplash.com/photo-1593560708920-61dd98c46a4b?auto=format&fit=crop&w=900&q=85"),
            ("BBQ Chicken Pizza", "Chicken, barbecue sauce and cheese on a crisp base", 290, False, "Pizzas", "https://images.unsplash.com/photo-1565299507177-b0ac66763828?auto=format&fit=crop&w=900&q=85"),
            ("Pepperoni & Chicken Feast Pizza", "Chicken pepperoni and roasted chicken with extra cheese", 310, False, "Pizzas", "https://images.unsplash.com/photo-1628840042765-356cda60af13?auto=format&fit=crop&w=900&q=85"),
            ("Veg Schezwan Fried Rice", "Schezwan-style fried rice with crisp vegetables", 150, True, "Fried Rice", "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=85"),
            ("Chicken Fried Rice", "Wok-tossed rice with chicken and fresh vegetables", 180, False, "Fried Rice", "https://images.unsplash.com/photo-1512058564366-18510cecf30d?auto=format&fit=crop&w=900&q=85"),
            ("Veg Hakka Noodles", "Hakka noodles stir-fried with vegetables", 140, True, "Noodles", "https://images.unsplash.com/photo-1585032226651-00a6c3e0d0ac?auto=format&fit=crop&w=900&q=85"),
            ("Chicken Chilli Garlic Noodles", "Chicken noodles with chilli, garlic and vegetables", 170, False, "Noodles", "https://images.unsplash.com/photo-1612929633738-c1a66dbcced7?auto=format&fit=crop&w=900&q=85"),
        ]

        for restaurant_id, items in [(4, restaurant4_items), (5, restaurant5_items), (6, restaurant6_items)]:
            for name, description, price, is_veg, category, image_url in items:
                if name not in existing_menu:
                    db.add(MenuItem(
                        restaurant_id=restaurants[restaurant_id].id,
                        name=name,
                        description=description,
                        price_inr=price,
                        is_available=True,
                        is_veg=is_veg,
                        category=category,
                        image_url=image_url,
                    ))
        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
