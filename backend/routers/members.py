from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from backend.dependencies import get_db

from backend.models.person import Person
from backend.models.member import Member
from backend.models.employee import Employee
from backend.models.purchase import Purchase

from backend.schemas.member import MemberCreate, MemberResponse


router = APIRouter(prefix="/members", tags=["Members"])


def commit_changes(db: Session, message: str):
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(status_code=409, detail=message) from exc


def validate_member_dates(data: MemberCreate):
    if data.dob and data.dob > date.today():
        raise HTTPException(
            422,
            "A member's date of birth cannot be in the future."
        )

    if (
        data.dob
        and data.join_date
        and data.join_date < data.dob
    ):
        raise HTTPException(
            422,
            "A member's join date cannot be before their date of birth."
        )


def member_dict(member, person):
    return {
        "member_id": member.member_id,
        "person_id": person.person_id,
        "name": person.name,
        "address": person.address,
        "phone": person.phone,
        "dob": person.dob,
        "join_date": member.join_date,
        "gender": member.gender,
        "membership_type": member.membership_type,
    }


@router.post("/", response_model=MemberResponse, status_code=201)
def create_member(
    member_data: MemberCreate,
    db: Session = Depends(get_db)
):
    validate_member_dates(member_data)

    person = Person(
        name=member_data.name,
        address=member_data.address,
        phone=member_data.phone,
        dob=member_data.dob
    )

    db.add(person)
    db.flush()

    member = Member(
        person_id=person.person_id,
        join_date=member_data.join_date,
        gender=member_data.gender,
        membership_type=member_data.membership_type
    )

    db.add(member)

    commit_changes(db, "Could not create member.")

    db.refresh(member)
    db.refresh(person)

    return member_dict(member, person)


@router.get("/", response_model=list[MemberResponse])
def get_members(db: Session = Depends(get_db)):
    results = (
        db.query(Member, Person)
        .join(Person, Member.person_id == Person.person_id)
        .all()
    )

    return [member_dict(member, person) for member, person in results]


@router.get("/{member_id}", response_model=MemberResponse)
def get_member(member_id: int, db: Session = Depends(get_db)):
    result = (
        db.query(Member, Person)
        .join(Person, Member.person_id == Person.person_id)
        .filter(Member.member_id == member_id)
        .first()
    )

    if not result:
        raise HTTPException(404, "Member not found.")

    return member_dict(*result)


@router.put("/{member_id}", response_model=MemberResponse)
def update_member(
    member_id: int,
    member_data: MemberCreate,
    db: Session = Depends(get_db)
):
    member = db.query(Member).filter_by(
        member_id=member_id
    ).first()

    if not member:
        raise HTTPException(404, "Member not found.")

    person = db.query(Person).filter_by(
        person_id=member.person_id
    ).first()

    if not person:
        raise HTTPException(404, "Member's person record was not found.")

    validate_member_dates(member_data)

    person.name = member_data.name
    person.address = member_data.address
    person.phone = member_data.phone
    person.dob = member_data.dob

    member.join_date = member_data.join_date
    member.gender = member_data.gender
    member.membership_type = member_data.membership_type

    commit_changes(db, "Could not update member.")

    db.refresh(member)
    db.refresh(person)

    return member_dict(member, person)


@router.delete("/{member_id}", status_code=204)
def delete_member(
    member_id: int,
    db: Session = Depends(get_db)
):
    member = db.query(Member).filter_by(
        member_id=member_id
    ).first()

    if not member:
        raise HTTPException(404, "Member not found.")

    has_purchases = db.query(Purchase).filter_by(
        member_id=member_id
    ).first()

    if has_purchases:
        raise HTTPException(
            status_code=409,
            detail=(
                "Cannot delete this member because they have existing "
                "purchase records. Delete or reassign those purchases first."
            )
        )

    person = db.query(Person).filter_by(
        person_id=member.person_id
    ).first()

    db.delete(member)

    # Keep the Person record if it is also associated with an employee.
    if person:
        other_member = db.query(Member).filter_by(
            person_id=person.person_id
        ).first()

        other_employee = db.query(Employee).filter_by(
            person_id=person.person_id
        ).first()

        if not other_member and not other_employee:
            db.delete(person)

    commit_changes(db, "Could not delete member.")