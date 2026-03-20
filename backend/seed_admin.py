from database import SessionLocal
from models import User
from auth import get_password_hash

def create_admin():
    db = SessionLocal()
    existing_admin = db.query(User).filter(User.email == "admin@firealert.com").first()
    
    if not existing_admin:
        admin_user = User(
            email="admin@firealert.com",
            full_name="System Admin",
            role="admin",
            hashed_password=get_password_hash("admin123")
        )
        db.add(admin_user)
        db.commit()
        print("Admin user created successfully!")
    else:
        print("Admin user already exists!")
    db.close()

if __name__ == "__main__":
    create_admin()
