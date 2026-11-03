from sqlalchemy import Column, Integer, Date, ForeignKey
from backend.database import Base


class Purchase(Base):
    __tablename__ = "purchase"

    member_id = Column(Integer, ForeignKey("member.member_id"), primary_key=True)
    item_number = Column(Integer, ForeignKey("item.item_number"), primary_key=True)
    date_of_purchase = Column(Date, primary_key=True)
    employee_id = Column(Integer, ForeignKey("employee.employee_id"))
    quantity = Column(Integer, nullable=False)