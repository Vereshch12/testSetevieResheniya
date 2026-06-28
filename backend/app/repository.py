import enum
from dataclasses import dataclass

from sqlalchemy import asc, case, desc, func, or_, select
from sqlalchemy.orm import Session

from .models import Priority, Status, Ticket
from .schemas import TicketCreate


class SortField(str, enum.Enum):
    created_at = "created_at"
    priority = "priority"


class SortOrder(str, enum.Enum):
    asc = "asc"
    desc = "desc"


@dataclass
class TicketQuery:
    search: str | None = None
    status: Status | None = None
    priority: Priority | None = None
    sort: SortField = SortField.created_at
    order: SortOrder = SortOrder.desc
    page: int = 1
    page_size: int = 10


priority_rank = case(
    (Ticket.priority == Priority.low, 1),
    (Ticket.priority == Priority.normal, 2),
    (Ticket.priority == Priority.high, 3),
)


def paginate_tickets(session: Session, query: TicketQuery) -> tuple[list[Ticket], int]:
    statement = select(Ticket)

    if query.status is not None:
        statement = statement.where(Ticket.status == query.status)
    if query.priority is not None:
        statement = statement.where(Ticket.priority == query.priority)
    if query.search:
        pattern = f"%{query.search}%"
        statement = statement.where(
            or_(Ticket.title.ilike(pattern), Ticket.description.ilike(pattern))
        )

    total = session.scalar(select(func.count()).select_from(statement.subquery())) or 0

    sort_column = priority_rank if query.sort is SortField.priority else Ticket.created_at
    direction = asc if query.order is SortOrder.asc else desc
    statement = statement.order_by(direction(sort_column), Ticket.id.desc())
    statement = statement.offset((query.page - 1) * query.page_size).limit(query.page_size)

    items = list(session.scalars(statement).all())
    return items, total


def get_ticket(session: Session, ticket_id: int) -> Ticket | None:
    return session.get(Ticket, ticket_id)


def create_ticket(session: Session, data: TicketCreate) -> Ticket:
    ticket = Ticket(
        title=data.title,
        description=data.description,
        status=data.status,
        priority=data.priority,
    )
    session.add(ticket)
    session.commit()
    session.refresh(ticket)
    return ticket


def update_status(session: Session, ticket: Ticket, status: Status) -> Ticket:
    ticket.status = status
    session.commit()
    session.refresh(ticket)
    return ticket


def delete_ticket(session: Session, ticket: Ticket) -> None:
    session.delete(ticket)
    session.commit()
