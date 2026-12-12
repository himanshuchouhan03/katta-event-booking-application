from datetime import timedelta
from decimal import Decimal

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from events.models import Event

pytestmark = pytest.mark.django_db


@pytest.fixture
def booking_clients():
    user_model = get_user_model()
    owner = user_model.objects.create_user(
        username='booking-owner',
        email='booking-owner@example.com',
        password='G7!v#qL9pR2x',
    )
    other_user = user_model.objects.create_user(
        username='booking-other',
        email='booking-other@example.com',
        password='G7!v#qL9pR2x',
    )
    owner_client = APIClient()
    owner_client.force_authenticate(user=owner)
    other_client = APIClient()
    other_client.force_authenticate(user=other_user)
    return owner_client, other_client


def create_event(
    *,
    code='BOOK-EVENT',
    seats_available=5,
    start_datetime=None,
    ticket_price=Decimal('25.50'),
):
    return Event.objects.create(
        code=code,
        name='Booking Test Event',
        venue='Kata Arena',
        category=Event.Category.CONCERT,
        start_datetime=start_datetime or timezone.now() + timedelta(days=2),
        ticket_price=ticket_price,
        seats_available=seats_available,
    )


def book_event(client, event, tickets):
    return client.post(
        f'/api/events/{event.pk}/book/',
        {'tickets': tickets},
        format='json',
    )


def cancel_booking(client, booking_id):
    return client.post(f'/api/bookings/{booking_id}/cancel/', format='json')


def test_valid_booking_decreases_seats_and_records_total_price(booking_clients):
    owner_client, _ = booking_clients
    event = create_event(seats_available=5)

    response = book_event(owner_client, event, 2)

    assert response.status_code == 201
    assert response.data['tickets'] == 2
    assert response.data['total_price'] == '51.00'
    assert response.data['status'] == 'confirmed'
    event.refresh_from_db()
    assert event.seats_available == 3


@pytest.mark.parametrize('tickets', [0, -1, 1.5, 6, True])
def test_invalid_ticket_count_does_not_change_seats(booking_clients, tickets):
    owner_client, _ = booking_clients
    event = create_event(seats_available=5)

    response = book_event(owner_client, event, tickets)

    assert response.status_code == 400
    assert 'error' in response.data
    event.refresh_from_db()
    assert event.seats_available == 5


def test_booking_rejects_past_event_without_changing_seats(booking_clients):
    owner_client, _ = booking_clients
    event = create_event(
        start_datetime=timezone.now() - timedelta(minutes=1),
        seats_available=5,
    )

    response = book_event(owner_client, event, 1)

    assert response.status_code == 400
    assert 'error' in response.data
    event.refresh_from_db()
    assert event.seats_available == 5


def test_booking_total_price_is_a_snapshot(booking_clients):
    owner_client, _ = booking_clients
    event = create_event(ticket_price=Decimal('25.50'))

    response = book_event(owner_client, event, 2)
    event.ticket_price = Decimal('40.00')
    event.save(update_fields=('ticket_price',))
    bookings_response = owner_client.get('/api/bookings/me/')

    assert response.status_code == 201
    assert bookings_response.status_code == 200
    assert bookings_response.data[0]['total_price'] == '51.00'


def test_only_booking_owner_can_cancel(booking_clients):
    owner_client, other_client = booking_clients
    event = create_event(seats_available=5)
    booking = book_event(owner_client, event, 2).data

    response = cancel_booking(other_client, booking['id'])
    owner_bookings = owner_client.get('/api/bookings/me/')

    assert response.status_code in {403, 404}
    assert owner_bookings.data[0]['status'] == 'confirmed'
    event.refresh_from_db()
    assert event.seats_available == 3


def test_cannot_cancel_booking_after_event_starts(booking_clients):
    owner_client, _ = booking_clients
    event = create_event(seats_available=5)
    booking = book_event(owner_client, event, 2).data
    event.start_datetime = timezone.now() - timedelta(minutes=1)
    event.save(update_fields=('start_datetime',))

    response = cancel_booking(owner_client, booking['id'])
    owner_bookings = owner_client.get('/api/bookings/me/')

    assert response.status_code == 400
    assert owner_bookings.data[0]['status'] == 'confirmed'
    event.refresh_from_db()
    assert event.seats_available == 3


def test_cancel_restores_tickets_to_event(booking_clients):
    owner_client, _ = booking_clients
    event = create_event(seats_available=5)
    booking = book_event(owner_client, event, 2).data

    response = cancel_booking(owner_client, booking['id'])

    assert response.status_code == 200
    assert response.data['status'] == 'cancelled'
    event.refresh_from_db()
    assert event.seats_available == 5


def test_second_cancel_is_rejected_without_restoring_tickets_twice(booking_clients):
    owner_client, _ = booking_clients
    event = create_event(seats_available=5)
    booking = book_event(owner_client, event, 2).data
    first_response = cancel_booking(owner_client, booking['id'])
    event.refresh_from_db()
    seats_after_first_cancel = event.seats_available

    second_response = cancel_booking(owner_client, booking['id'])

    assert first_response.status_code == 200
    assert second_response.status_code == 400
    event.refresh_from_db()
    assert event.seats_available == seats_after_first_cancel == 5


def test_my_bookings_is_isolated_and_newest_first(booking_clients):
    owner_client, other_client = booking_clients
    first_event = create_event(code='BOOK-EVENT-1')
    second_event = create_event(code='BOOK-EVENT-2')
    other_event = create_event(code='BOOK-EVENT-3')
    first_booking = book_event(owner_client, first_event, 1).data
    second_booking = book_event(owner_client, second_event, 1).data
    book_event(other_client, other_event, 1)

    response = owner_client.get('/api/bookings/me/')

    assert response.status_code == 200
    assert [booking['id'] for booking in response.data] == [
        second_booking['id'],
        first_booking['id'],
    ]


def test_booking_endpoints_require_authentication():
    event = create_event()
    client = APIClient()

    booking_response = book_event(client, event, 1)
    list_response = client.get('/api/bookings/me/')
    cancel_response = client.post('/api/bookings/1/cancel/', format='json')

    assert booking_response.status_code == 401
    assert list_response.status_code == 401
    assert cancel_response.status_code == 401
