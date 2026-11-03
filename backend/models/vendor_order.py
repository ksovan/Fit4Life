from sqlalchemy import Column, Integer, Date, String, ForeignKey
from backend.database import Base


class VendorOrder(Base):
    __tablename__ = "vendor_order"

    order_number = Column(Integer, primary_key=True, index=True)
    item_number = Column(Integer, ForeignKey("item.item_number"))
    employee_id = Column(Integer, ForeignKey("employee.employee_id"))
    vendor_name = Column(String(50), ForeignKey("vendor.vendor_name"))
    order_date = Column(Date)
    quantity_ordered = Column(Integer, nullable=False)