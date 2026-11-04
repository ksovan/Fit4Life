from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.dependencies import get_db

from backend.models.person import Person
from backend.models.employee import Employee
from backend.models.item import Item
from backend.models.vendor import Vendor
from backend.models.purchase import Purchase
from backend.models.vendor_order import VendorOrder

from backend.schemas.management import (
    EmployeeCreate, EmployeeResponse,
    ItemCreate, ItemResponse,
    VendorCreate, VendorResponse,
    PurchaseCreate, PurchaseResponse,
    VendorOrderCreate, VendorOrderResponse
)

router = APIRouter(tags=["Management"])


# ---------------- EMPLOYEES ----------------

@router.post("/employees/", response_model=EmployeeResponse, status_code=201)
def create_employee(data: EmployeeCreate, db: Session = Depends(get_db)):
    person = Person(
        name=data.name,
        address=data.address,
        phone=data.phone,
        dob=data.dob
    )

    db.add(person)
    db.flush()

    employee = Employee(person_id=person.person_id)

    db.add(employee)
    db.commit()
    db.refresh(employee)

    return {
        "employee_id": employee.employee_id,
        "person_id": person.person_id,
        "name": person.name,
        "address": person.address,
        "phone": person.phone,
        "dob": person.dob
    }


@router.get("/employees/", response_model=list[EmployeeResponse])
def get_employees(db: Session = Depends(get_db)):
    results = db.query(Employee, Person).join(
        Person, Employee.person_id == Person.person_id
    ).all()

    return [
        {
            "employee_id": employee.employee_id,
            "person_id": person.person_id,
            "name": person.name,
            "address": person.address,
            "phone": person.phone,
            "dob": person.dob
        }
        for employee, person in results
    ]


@router.delete("/employees/{employee_id}", status_code=204)
def delete_employee(employee_id: int, db: Session = Depends(get_db)):
    employee = db.query(Employee).filter(
        Employee.employee_id == employee_id
    ).first()

    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    person = db.query(Person).filter(
        Person.person_id == employee.person_id
    ).first()

    db.delete(employee)

    if person:
        db.delete(person)

    db.commit()

@router.get("/employees/{employee_id}", response_model=EmployeeResponse)
def get_employee(employee_id: int, db: Session = Depends(get_db)):
    result = db.query(Employee, Person).join(
        Person, Employee.person_id == Person.person_id
    ).filter(Employee.employee_id == employee_id).first()

    if not result:
        raise HTTPException(status_code=404, detail="Employee not found")

    employee, person = result

    return {
        "employee_id": employee.employee_id,
        "person_id": person.person_id,
        "name": person.name,
        "address": person.address,
        "phone": person.phone,
        "dob": person.dob
    }


@router.put("/employees/{employee_id}", response_model=EmployeeResponse)
def update_employee(
    employee_id: int,
    employee_data: EmployeeCreate,
    db: Session = Depends(get_db)
):
    employee = db.query(Employee).filter(
        Employee.employee_id == employee_id
    ).first()

    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    person = db.query(Person).filter(
        Person.person_id == employee.person_id
    ).first()

    if not person:
        raise HTTPException(status_code=404, detail="Person not found")

    person.name = employee_data.name
    person.address = employee_data.address
    person.phone = employee_data.phone
    person.dob = employee_data.dob

    db.commit()
    db.refresh(employee)
    db.refresh(person)

    return {
        "employee_id": employee.employee_id,
        "person_id": person.person_id,
        "name": person.name,
        "address": person.address,
        "phone": person.phone,
        "dob": person.dob
    }


# ---------------- ITEMS ----------------

@router.post("/items/", response_model=ItemResponse, status_code=201)
def create_item(data: ItemCreate, db: Session = Depends(get_db)):
    item = Item(**data.model_dump())

    db.add(item)
    db.commit()
    db.refresh(item)

    return item


@router.get("/items/", response_model=list[ItemResponse])
def get_items(db: Session = Depends(get_db)):
    return db.query(Item).all()


@router.get("/items/{item_number}", response_model=ItemResponse)
def get_item(item_number: int, db: Session = Depends(get_db)):
    item = db.query(Item).filter(
        Item.item_number == item_number
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    return item


@router.delete("/items/{item_number}", status_code=204)
def delete_item(item_number: int, db: Session = Depends(get_db)):
    item = db.query(Item).filter(
        Item.item_number == item_number
    ).first()

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    db.delete(item)
    db.commit()


# ---------------- VENDORS ----------------

@router.post("/vendors/", response_model=VendorResponse, status_code=201)
def create_vendor(data: VendorCreate, db: Session = Depends(get_db)):
    vendor = Vendor(**data.model_dump())

    db.add(vendor)
    db.commit()
    db.refresh(vendor)

    return vendor


@router.get("/vendors/", response_model=list[VendorResponse])
def get_vendors(db: Session = Depends(get_db)):
    return db.query(Vendor).all()


@router.delete("/vendors/{vendor_name}", status_code=204)
def delete_vendor(vendor_name: str, db: Session = Depends(get_db)):
    vendor = db.query(Vendor).filter(
        Vendor.vendor_name == vendor_name
    ).first()

    if not vendor:
        raise HTTPException(status_code=404, detail="Vendor not found")

    db.delete(vendor)
    db.commit()


# ---------------- PURCHASES ----------------

@router.post("/purchases/", response_model=PurchaseResponse, status_code=201)
def create_purchase(data: PurchaseCreate, db: Session = Depends(get_db)):
    purchase = Purchase(**data.model_dump())

    db.add(purchase)
    db.commit()
    db.refresh(purchase)

    return purchase


@router.get("/purchases/", response_model=list[PurchaseResponse])
def get_purchases(db: Session = Depends(get_db)):
    return db.query(Purchase).all()


# ---------------- VENDOR ORDERS ----------------

@router.post("/vendor-orders/", response_model=VendorOrderResponse, status_code=201)
def create_vendor_order(data: VendorOrderCreate, db: Session = Depends(get_db)):
    order = VendorOrder(**data.model_dump())

    db.add(order)
    db.commit()
    db.refresh(order)

    return order


@router.get("/vendor-orders/", response_model=list[VendorOrderResponse])
def get_vendor_orders(db: Session = Depends(get_db)):
    return db.query(VendorOrder).all()