from sqlalchemy import Column, Integer, String, Date
from backend.database import Base
from sqlalchemy.orm import relationship


class Person(Base):
    __tablename__ = "person"

    members = relationship("Member", back_populates="person")
    employees = relationship("Employee", back_populates="person")
    
    person_id = Column(Integer, primary_key=True, index=True)
    name = Column(String(25), nullable=False)
    address = Column(String(50))
    phone = Column(String(15))
    dob = Column(Date)