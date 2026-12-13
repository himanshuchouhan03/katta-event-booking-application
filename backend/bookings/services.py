from django.db import transaction
from django.db.models import F
from django.utils import timezone
from rest_framework.exceptions import NotFound, ValidationError

from bookings.models import Booking
from events.models import Event


@transaction.atomic
def book_event(*, user, event_id, tickets):
    if tickets < 1:
        raise ValidationError({'tickets': 'At least one ticket is required.'})

    try:
        event = Event.objects.get(pk=event_id)
    except Event.DoesNotExist as exc:
        raise NotFound('Event not found.') from exc

    now = timezone.now()
    if event.start_datetime <= now:
        raise ValidationError({'event': 'This event has already started.'})

    seats_updated = Event.objects.filter(
        pk=event_id,
        start_datetime__gt=now,
        seats_available__gte=tickets,
    ).update(seats_available=F('seats_available') - tickets)
    if not seats_updated:
        event.refresh_from_db()
        if event.start_datetime <= timezone.now():
            raise ValidationError({'event': 'This event has already started.'})
        raise ValidationError({'tickets': 'Not enough seats are available.'})

    event.refresh_from_db(fields=('ticket_price',))
    return Booking.objects.create(
        user=user,
        event=event,
        tickets=tickets,
        total_price=event.ticket_price * tickets,
    )


def get_user_bookings(user):
    return Booking.objects.filter(user=user).select_related('event').order_by(
        '-booked_at',
        '-pk',
    )


def get_all_bookings():
    return Booking.objects.select_related('user', 'event').order_by(
        '-booked_at',
        '-pk',
    )


@transaction.atomic
def cancel_booking(*, user, booking_id):
    try:
        booking = Booking.objects.select_related('event').get(
            pk=booking_id,
            user=user,
        )
    except Booking.DoesNotExist as exc:
        raise NotFound('Booking not found.') from exc

    if booking.status != Booking.Status.CONFIRMED:
        raise ValidationError({'status': 'This booking is already cancelled.'})

    now = timezone.now()
    if booking.event.start_datetime <= now:
        raise ValidationError({'event': 'This event has already started.'})

    status_updated = Booking.objects.filter(
        pk=booking.pk,
        user=user,
        status=Booking.Status.CONFIRMED,
        event__start_datetime__gt=now,
    ).update(status=Booking.Status.CANCELLED)
    if not status_updated:
        booking.refresh_from_db()
        if booking.status != Booking.Status.CONFIRMED:
            raise ValidationError({'status': 'This booking is already cancelled.'})
        raise ValidationError({'event': 'This event has already started.'})

    Event.objects.filter(pk=booking.event_id).update(
        seats_available=F('seats_available') + booking.tickets,
    )
    booking.refresh_from_db()
    return booking
