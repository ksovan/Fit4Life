from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.dependencies import get_db
from backend.models.person import Person
from backend.models.employee import Employee
from backend.models.member import Member
from backend.models.item import Item
from backend.models.vendor import Vendor
from backend.models.purchase import Purchase
from backend.models.vendor_order import VendorOrder

from backend.schemas.management import (
    EmployeeCreate, EmployeeResponse,
    ItemCreate, ItemResponse,
    VendorCreate, VendorResponse,
    PurchaseCreate, PurchaseResponse,
    VendorOrderCreate, VendorOrderResponse,
)

router = APIRouter(tags=["Management"])


# =============================================================================
# SHARED HELPERS
# =============================================================================

def commit_changes(db: Session, message: str):
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail=message) from exc


def require_record(record, message: str):
    if record is None:
        raise HTTPException(status_code=404, detail=message)
    return record


def validate_positive_quantity(quantity: int, label: str):
    if quantity <= 0:
        raise HTTPException(
            status_code=422,
            detail=f"{label} must be greater than zero."
        )


def validate_person_dates(dob, label="Person"):
    if dob and dob > date.today():
        raise HTTPException(
            status_code=422,
            detail=f"{label}'s date of birth cannot be in the future."
        )


def validate_purchase_references(data, db):
    member = db.query(Member).filter_by(member_id=data.member_id).first()
    item = db.query(Item).filter_by(item_number=data.item_number).first()

    if not member:
        raise HTTPException(404, "The selected member does not exist.")

    if not item:
        raise HTTPException(404, "The selected inventory item does not exist.")

    if data.employee_id is not None:
        employee = db.query(Employee).filter_by(
            employee_id=data.employee_id
        ).first()

        if not employee:
            raise HTTPException(404, "The selected employee does not exist.")

    return item


def validate_vendor_order_references(data, db):
    item = db.query(Item).filter_by(item_number=data.item_number).first()
    employee = db.query(Employee).filter_by(
        employee_id=data.employee_id
    ).first()
    vendor = db.query(Vendor).filter_by(
        vendor_name=data.vendor_name
    ).first()

    if not item:
        raise HTTPException(404, "The selected inventory item does not exist.")

    if not employee:
        raise HTTPException(404, "The selected employee does not exist.")

    if not vendor:
        raise HTTPException(404, "The selected vendor does not exist.")

    return item


def employee_dict(employee, person):
    return {
        "employee_id": employee.employee_id,
        "person_id": person.person_id,
        "name": person.name,
        "address": person.address,
        "phone": person.phone,
        "dob": person.dob,
    }


# =============================================================================
# EMPLOYEES
# =============================================================================

@router.post(
    "/employees/",
    response_model=EmployeeResponse,
    status_code=201
)
def create_employee(data: EmployeeCreate, db: Session = Depends(get_db)):
    validate_person_dates(data.dob, "Employee")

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

    commit_changes(db, "Could not create employee.")

    db.refresh(employee)
    db.refresh(person)

    return employee_dict(employee, person)


@router.get("/employees/", response_model=list[EmployeeResponse])
def get_employees(db: Session = Depends(get_db)):
    results = (
        db.query(Employee, Person)
        .join(Person, Employee.person_id == Person.person_id)
        .all()
    )

    return [employee_dict(employee, person) for employee, person in results]


@router.get("/employees/{employee_id}", response_model=EmployeeResponse)
def get_employee(employee_id: int, db: Session = Depends(get_db)):
    result = (
        db.query(Employee, Person)
        .join(Person, Employee.person_id == Person.person_id)
        .filter(Employee.employee_id == employee_id)
        .first()
    )

    if not result:
        raise HTTPException(404, "Employee not found.")

    return employee_dict(*result)


@router.put("/employees/{employee_id}", response_model=EmployeeResponse)
def update_employee(
    employee_id: int,
    data: EmployeeCreate,
    db: Session = Depends(get_db)
):
    employee = require_record(
        db.query(Employee).filter_by(employee_id=employee_id).first(),
        "Employee not found."
    )

    person = require_record(
        db.query(Person).filter_by(person_id=employee.person_id).first(),
        "Employee's person record was not found."
    )

    validate_person_dates(data.dob, "Employee")

    person.name = data.name
    person.address = data.address
    person.phone = data.phone
    person.dob = data.dob

    commit_changes(db, "Could not update employee.")

    db.refresh(person)
    return employee_dict(employee, person)


@router.delete("/employees/{employee_id}", status_code=204)
def delete_employee(employee_id: int, db: Session = Depends(get_db)):
    employee = require_record(
        db.query(Employee).filter_by(employee_id=employee_id).first(),
        "Employee not found."
    )

    has_purchases = db.query(Purchase).filter_by(
        employee_id=employee_id
    ).first()

    has_orders = db.query(VendorOrder).filter_by(
        employee_id=employee_id
    ).first()

    if has_purchases or has_orders:
        raise HTTPException(
            status_code=409,
            detail=(
                "Cannot delete this employee because they are associated "
                "with existing purchases or vendor orders. Remove or "
                "reassign those records first."
            )
        )

    person = db.query(Person).filter_by(
        person_id=employee.person_id
    ).first()

    db.delete(employee)

    # A Person can potentially be both a member and an employee.
    # Only delete the Person record if no other role uses it.
    if person:
        other_member = db.query(Member).filter_by(
            person_id=person.person_id
        ).first()

        other_employee = db.query(Employee).filter_by(
            person_id=person.person_id
        ).first()

        if not other_member and not other_employee:
            db.delete(person)

    commit_changes(db, "Could not delete employee.")


# =============================================================================
# INVENTORY
# =============================================================================

@router.post("/items/", response_model=ItemResponse, status_code=201)
def create_item(data: ItemCreate, db: Session = Depends(get_db)):
    if data.quantity is not None and data.quantity < 0:
        raise HTTPException(
            422,
            "Inventory quantity cannot be negative."
        )

    item = Item(**data.model_dump())
    db.add(item)

    commit_changes(db, "Could not create inventory item.")

    db.refresh(item)
    return item


@router.get("/items/", response_model=list[ItemResponse])
def get_items(db: Session = Depends(get_db)):
    return db.query(Item).order_by(Item.item_number).all()


@router.get("/items/{item_number}", response_model=ItemResponse)
def get_item(item_number: int, db: Session = Depends(get_db)):
    return require_record(
        db.query(Item).filter_by(item_number=item_number).first(),
        "Inventory item not found."
    )


@router.put("/items/{item_number}", response_model=ItemResponse)
def update_item(
    item_number: int,
    data: ItemCreate,
    db: Session = Depends(get_db)
):
    item = require_record(
        db.query(Item).filter_by(item_number=item_number).first(),
        "Inventory item not found."
    )

    if data.quantity is not None and data.quantity < 0:
        raise HTTPException(
            422,
            "Inventory quantity cannot be negative."
        )

    item.quantity = data.quantity
    item.date_next_order = data.date_next_order

    commit_changes(db, "Could not update inventory item.")

    db.refresh(item)
    return item


@router.delete("/items/{item_number}", status_code=204)
def delete_item(item_number: int, db: Session = Depends(get_db)):
    item = require_record(
        db.query(Item).filter_by(item_number=item_number).first(),
        "Inventory item not found."
    )

    has_purchases = db.query(Purchase).filter_by(
        item_number=item_number
    ).first()

    has_orders = db.query(VendorOrder).filter_by(
        item_number=item_number
    ).first()

    if has_purchases or has_orders:
        raise HTTPException(
            status_code=409,
            detail=(
                "Cannot delete this inventory item because it is referenced "
                "by existing purchases or vendor orders. Remove those "
                "records first."
            )
        )

    db.delete(item)
    commit_changes(db, "Could not delete inventory item.")


# =============================================================================
# VENDORS
# =============================================================================

@router.post("/vendors/", response_model=VendorResponse, status_code=201)
def create_vendor(data: VendorCreate, db: Session = Depends(get_db)):
    existing = db.query(Vendor).filter_by(
        vendor_name=data.vendor_name
    ).first()

    if existing:
        raise HTTPException(
            409,
            "A vendor with this name already exists."
        )

    vendor = Vendor(**data.model_dump())
    db.add(vendor)

    commit_changes(db, "Could not create vendor.")

    db.refresh(vendor)
    return vendor


@router.get("/vendors/", response_model=list[VendorResponse])
def get_vendors(db: Session = Depends(get_db)):
    return db.query(Vendor).order_by(Vendor.vendor_name).all()


@router.get("/vendors/{vendor_name}", response_model=VendorResponse)
def get_vendor(vendor_name: str, db: Session = Depends(get_db)):
    return require_record(
        db.query(Vendor).filter_by(vendor_name=vendor_name).first(),
        "Vendor not found."
    )


@router.put("/vendors/{vendor_name}", response_model=VendorResponse)
def update_vendor(
    vendor_name: str,
    data: VendorCreate,
    db: Session = Depends(get_db)
):
    vendor = require_record(
        db.query(Vendor).filter_by(vendor_name=vendor_name).first(),
        "Vendor not found."
    )

    # Vendor names are primary keys and are referenced by vendor orders.
    if data.vendor_name != vendor_name:
        has_orders = db.query(VendorOrder).filter_by(
            vendor_name=vendor_name
        ).first()

        if has_orders:
            raise HTTPException(
                409,
                "Cannot rename this vendor because existing vendor orders "
                "reference it. You can still update its address and phone."
            )

        duplicate = db.query(Vendor).filter_by(
            vendor_name=data.vendor_name
        ).first()

        if duplicate:
            raise HTTPException(
                409,
                "A vendor with the new name already exists."
            )

    vendor.vendor_name = data.vendor_name
    vendor.address = data.address
    vendor.phone_number = data.phone_number

    commit_changes(db, "Could not update vendor.")

    db.refresh(vendor)
    return vendor


@router.delete("/vendors/{vendor_name}", status_code=204)
def delete_vendor(vendor_name: str, db: Session = Depends(get_db)):
    vendor = require_record(
        db.query(Vendor).filter_by(vendor_name=vendor_name).first(),
        "Vendor not found."
    )

    has_orders = db.query(VendorOrder).filter_by(
        vendor_name=vendor_name
    ).first()

    if has_orders:
        raise HTTPException(
            status_code=409,
            detail=(
                "Cannot delete this vendor because existing vendor orders "
                "reference it. Remove those orders first."
            )
        )

    db.delete(vendor)
    commit_changes(db, "Could not delete vendor.")


# =============================================================================
# MEMBER PURCHASES
# =============================================================================

@router.post("/purchases/", response_model=PurchaseResponse, status_code=201)
def create_purchase(data: PurchaseCreate, db: Session = Depends(get_db)):
    validate_positive_quantity(data.quantity, "Purchase quantity")

    if data.date_of_purchase > date.today():
        raise HTTPException(
            422,
            "A purchase date cannot be in the future."
        )

    item = validate_purchase_references(data, db)

    available = item.quantity or 0

    if available < data.quantity:
        raise HTTPException(
            409,
            f"Not enough stock. Available: {available}; requested: {data.quantity}."
        )

    purchase = Purchase(**data.model_dump())

    # A member purchase removes stock from inventory.
    item.quantity = available - data.quantity

    db.add(purchase)

    commit_changes(
        db,
        "Could not create purchase. Check the references and make sure "
        "the member/item/date combination is unique."
    )

    db.refresh(purchase)
    return purchase


@router.get("/purchases/", response_model=list[PurchaseResponse])
def get_purchases(db: Session = Depends(get_db)):
    return (
        db.query(Purchase)
        .order_by(Purchase.date_of_purchase.desc())
        .all()
    )


@router.put(
    "/purchases/{member_id}/{item_number}/{date_of_purchase}",
    response_model=PurchaseResponse
)
def update_purchase(
    member_id: int,
    item_number: int,
    date_of_purchase: date,
    data: PurchaseCreate,
    db: Session = Depends(get_db)
):
    purchase = require_record(
        db.query(Purchase).filter_by(
            member_id=member_id,
            item_number=item_number,
            date_of_purchase=date_of_purchase
        ).first(),
        "Purchase not found."
    )

    validate_positive_quantity(data.quantity, "Purchase quantity")

    if data.date_of_purchase > date.today():
        raise HTTPException(
            422,
            "A purchase date cannot be in the future."
        )

    new_item = validate_purchase_references(data, db)

    if data.employee_id is not None:
        if not db.query(Employee).filter_by(
            employee_id=data.employee_id
        ).first():
            raise HTTPException(404, "The selected employee does not exist.")

    old_item = db.query(Item).filter_by(
        item_number=purchase.item_number
    ).first()

    if not old_item:
        raise HTTPException(
            409,
            "The original inventory item for this purchase no longer exists."
        )

    # Restore the original purchase quantity before applying the new one.
    balances = {
        old_item.item_number: (old_item, (old_item.quantity or 0) + purchase.quantity)
    }

    if new_item.item_number in balances:
        balances[new_item.item_number] = (
            new_item,
            balances[new_item.item_number][1] - data.quantity
        )
    else:
        balances[new_item.item_number] = (
            new_item,
            (new_item.quantity or 0) - data.quantity
        )

    for item, resulting_quantity in balances.values():
        if resulting_quantity < 0:
            raise HTTPException(
                409,
                f"Not enough stock for item #{item.item_number}. "
                f"Available after restoring the old purchase: "
                f"{resulting_quantity + data.quantity}."
            )

    # Prevent a collision with another purchase's composite primary key.
    if (
        data.member_id != member_id
        or data.item_number != item_number
        or data.date_of_purchase != date_of_purchase
    ):
        duplicate = db.query(Purchase).filter_by(
            member_id=data.member_id,
            item_number=data.item_number,
            date_of_purchase=data.date_of_purchase
        ).first()

        if duplicate:
            raise HTTPException(
                409,
                "A purchase already exists for this member, item, and date."
            )

    for item, resulting_quantity in balances.values():
        item.quantity = resulting_quantity

    purchase.member_id = data.member_id
    purchase.item_number = data.item_number
    purchase.date_of_purchase = data.date_of_purchase
    purchase.employee_id = data.employee_id
    purchase.quantity = data.quantity

    commit_changes(db, "Could not update purchase.")

    db.refresh(purchase)
    return purchase


@router.delete(
    "/purchases/{member_id}/{item_number}/{date_of_purchase}",
    status_code=204
)
def delete_purchase(
    member_id: int,
    item_number: int,
    date_of_purchase: date,
    db: Session = Depends(get_db)
):
    purchase = require_record(
        db.query(Purchase).filter_by(
            member_id=member_id,
            item_number=item_number,
            date_of_purchase=date_of_purchase
        ).first(),
        "Purchase not found."
    )

    item = db.query(Item).filter_by(
        item_number=purchase.item_number
    ).first()

    # Restore stock when a purchase is deleted.
    if item:
        item.quantity = (item.quantity or 0) + purchase.quantity

    db.delete(purchase)
    commit_changes(db, "Could not delete purchase.")


# =============================================================================
# VENDOR ORDERS
# =============================================================================

@router.post(
    "/vendor-orders/",
    response_model=VendorOrderResponse,
    status_code=201
)
def create_vendor_order(
    data: VendorOrderCreate,
    db: Session = Depends(get_db)
):
    validate_positive_quantity(data.quantity_ordered, "Order quantity")
    validate_vendor_order_references(data, db)

    order = VendorOrder(**data.model_dump())
    db.add(order)

    commit_changes(
        db,
        "Could not create vendor order. Check the selected item, employee, "
        "and vendor."
    )

    db.refresh(order)
    return order


@router.get(
    "/vendor-orders/",
    response_model=list[VendorOrderResponse]
)
def get_vendor_orders(db: Session = Depends(get_db)):
    return (
        db.query(VendorOrder)
        .order_by(VendorOrder.order_date.desc())
        .all()
    )


@router.get(
    "/vendor-orders/{order_number}",
    response_model=VendorOrderResponse
)
def get_vendor_order(order_number: int, db: Session = Depends(get_db)):
    return require_record(
        db.query(VendorOrder).filter_by(
            order_number=order_number
        ).first(),
        "Vendor order not found."
    )


@router.put(
    "/vendor-orders/{order_number}",
    response_model=VendorOrderResponse
)
def update_vendor_order(
    order_number: int,
    data: VendorOrderCreate,
    db: Session = Depends(get_db)
):
    order = require_record(
        db.query(VendorOrder).filter_by(
            order_number=order_number
        ).first(),
        "Vendor order not found."
    )

    validate_positive_quantity(data.quantity_ordered, "Order quantity")
    validate_vendor_order_references(data, db)

    order.item_number = data.item_number
    order.employee_id = data.employee_id
    order.vendor_name = data.vendor_name
    order.order_date = data.order_date
    order.quantity_ordered = data.quantity_ordered

    commit_changes(db, "Could not update vendor order.")

    db.refresh(order)
    return order


@router.delete("/vendor-orders/{order_number}", status_code=204)
def delete_vendor_order(
    order_number: int,
    db: Session = Depends(get_db)
):
    order = require_record(
        db.query(VendorOrder).filter_by(
            order_number=order_number
        ).first(),
        "Vendor order not found."
    )

    db.delete(order)
    commit_changes(db, "Could not delete vendor order.")