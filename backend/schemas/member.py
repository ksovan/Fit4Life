from datetime import date
from pydantic import BaseModel, ConfigDict


class MemberCreate(BaseModel):
    name: str
    address: str | None = None
    phone: str | None = None
    dob: date | None = None
    join_date: date | None = None
    gender: str | None = None
    membership_type: str | None = None


class MemberResponse(BaseModel):
    member_id: int
    person_id: int
    name: str
    address: str | None
    phone: str | None
    dob: date | None
    join_date: date | None
    gender: str | None
    membership_type: str | None

    model_config = ConfigDict(from_attributes=True)