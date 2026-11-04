from sqlalchemy import Column, Integer, String, Date, ForeignKey
from sqlalchemy.orm import relationship
from backend.database import Base


class Member(Base):
    __tablename__ = "member"

    member_id = Column(Integer, primary_key=True, index=True)
    join_date = Column(Date)
    gender = Column(String(30), nullable=True)
    membership_type = Column(String(30))
    person_id = Column(Integer, ForeignKey("person.person_id"))

    person = relationship("Person", back_populates="members")