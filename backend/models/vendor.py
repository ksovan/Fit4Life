from sqlalchemy import Column, String
from backend.database import Base


class Vendor(Base):
    __tablename__ = "vendor"

    vendor_name = Column(String(50), primary_key=True)
    address = Column(String(50))
    phone_number = Column(String(15))