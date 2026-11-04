from datetime import date
from pydantic import BaseModel, ConfigDict


# EMPLOYEES

class EmployeeCreate(BaseModel):
    name: str
    address: str | None = None
    phone: str | None = None
    dob: date | None = None


class EmployeeResponse(BaseModel):
    employee_id: int
    person_id: int
    name: str
    address: str | None
    phone: str | None
    dob: date | None

    model_config = ConfigDict(from_attributes=True)


# ITEMS

class ItemCreate(BaseModel):
    date_next_order: date | None = None
    quantity: int | None = None


class ItemResponse(BaseModel):
    item_number: int
    date_next_order: date | None
    quantity: int | None

    model_config = ConfigDict(from_attributes=True)


# VENDORS

class VendorCreate(BaseModel):
    vendor_name: str
    address: str | None = None
    phone_number: str | None = None


class VendorResponse(BaseModel):
    vendor_name: str
    address: str | None
    phone_number: str | None

    model_config = ConfigDict(from_attributes=True)


# PURCHASES

class PurchaseCreate(BaseModel):
    member_id: int
    item_number: int
    date_of_purchase: date
    employee_id: int | None = None
    quantity: int


class PurchaseResponse(BaseModel):
    member_id: int
    item_number: int
    date_of_purchase: date
    employee_id: int | None
    quantity: int

    model_config = ConfigDict(from_attributes=True)


# VENDOR ORDERS

class VendorOrderCreate(BaseModel):
    item_number: int
    employee_id: int
    vendor_name: str
    order_date: date | None = None
    quantity_ordered: int


class VendorOrderResponse(BaseModel):
    order_number: int
    item_number: int | None
    employee_id: int | None
    vendor_name: str | None
    order_date: date | None
    quantity_ordered: int

    model_config = ConfigDict(from_attributes=True)