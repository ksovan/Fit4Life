from sqlalchemy import Column, Integer, Date
from backend.database import Base


class Item(Base):
    __tablename__ = "item"

    item_number = Column(Integer, primary_key=True, index=True)
    date_next_order = Column(Date)
    quantity = Column(Integer)