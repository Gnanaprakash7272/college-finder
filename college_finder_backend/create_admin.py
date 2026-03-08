import os
import sys

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from app.db.session import SessionLocal
from app.models.user import User
from app.core.security import get_password_hash

def create_admin():
    db = SessionLocal()
    existing = db.query(User).filter(User.email == "gnanaprakash7272@gmail.com").first()
    if existing:
        existing.role = "admin"
        existing.password_hash = get_password_hash("prakash@#7272")
        db.commit()
        print("Admin user already exists. Role set to admin and password updated.")
    else:
        admin = User(
            email="gnanaprakash7272@gmail.com",
            name="Gnanaprakash Admin",
            password_hash=get_password_hash("prakash@#7272"),
            role="admin"
        )
        db.add(admin)
        db.commit()
        print("Admin Created successfully.")
    db.close()

if __name__ == "__main__":
    create_admin()
