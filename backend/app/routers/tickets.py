from math import ceil

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from .. import repository
from ..database import get_session
from ..models import Priority, Status
from ..repository import SortField, SortOrder, TicketQuery
from ..schemas import Page, TicketCreate, TicketRead, TicketStatusUpdate
from ..security import require_admin

router = APIRouter(prefix="/tickets", tags=["tickets"])


def build_query(
    search: str | None = Query(default=None),
    status: Status | None = Query(default=None),
    priority: Priority | None = Query(default=None),
    sort: SortField = Query(default=SortField.created_at),
    order: SortOrder = Query(default=SortOrder.desc),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=10, ge=1, le=100),
) -> TicketQuery:
    return TicketQuery(
        search=search,
        status=status,
        priority=priority,
        sort=sort,
        order=order,
        page=page,
        page_size=page_size,
    )


@router.get("", response_model=Page[TicketRead])
def list_tickets(
    query: TicketQuery = Depends(build_query),
    session: Session = Depends(get_session),
) -> Page[TicketRead]:
    items, total = repository.paginate_tickets(session, query)
    return Page(
        items=items,
        total=total,
        page=query.page,
        page_size=query.page_size,
        pages=ceil(total / query.page_size) if total else 0,
    )


@router.post("", response_model=TicketRead, status_code=status.HTTP_201_CREATED)
def create_ticket(
    payload: TicketCreate,
    session: Session = Depends(get_session),
) -> TicketRead:
    return repository.create_ticket(session, payload)


@router.patch("/{ticket_id}", response_model=TicketRead)
def update_ticket_status(
    ticket_id: int,
    payload: TicketStatusUpdate,
    session: Session = Depends(get_session),
) -> TicketRead:
    ticket = repository.get_ticket(session, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Заявка не найдена")
    if ticket.status is Status.done:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Заявку в статусе done нельзя изменить",
        )
    return repository.update_status(session, ticket, payload.status)


@router.delete("/{ticket_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_ticket(
    ticket_id: int,
    session: Session = Depends(get_session),
    _: str = Depends(require_admin),
) -> None:
    ticket = repository.get_ticket(session, ticket_id)
    if ticket is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Заявка не найдена")
    if ticket.status is Status.done:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Заявку в статусе done нельзя удалить",
        )
    repository.delete_ticket(session, ticket)
