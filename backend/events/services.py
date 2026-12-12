from django.db import IntegrityError, transaction
from django.db.models import F
from django.utils import timezone
from rest_framework.exceptions import NotFound, ValidationError

from events.models import Event


def list_upcoming_events():
    return Event.objects.filter(start_datetime__gte=timezone.now()).order_by(
        'start_datetime'
    )


def search_events(filters):
    events = Event.objects.all()
    if 'name' in filters:
        events = events.filter(name__icontains=filters['name'])
    if 'venue' in filters:
        events = events.filter(venue__icontains=filters['venue'])
    if 'category' in filters:
        events = events.filter(category=filters['category'])
    if 'date_from' in filters:
        events = events.filter(start_datetime__date__gte=filters['date_from'])
    if 'date_to' in filters:
        events = events.filter(start_datetime__date__lte=filters['date_to'])
    if 'min_price' in filters:
        events = events.filter(ticket_price__gte=filters['min_price'])
    if 'max_price' in filters:
        events = events.filter(ticket_price__lte=filters['max_price'])
    return events.order_by('start_datetime')


def get_event(event_id):
    try:
        return Event.objects.get(pk=event_id)
    except Event.DoesNotExist as exc:
        raise NotFound('Event not found.') from exc


def create_event(validated_data):
    _ensure_code_available(validated_data['code'])
    try:
        with transaction.atomic():
            return Event.objects.create(**validated_data)
    except IntegrityError as exc:
        raise ValidationError(
            {'code': 'An event with this code already exists.'}
        ) from exc


def update_event(event, validated_data):
    _ensure_code_available(validated_data['code'], exclude_id=event.pk)
    for field, value in validated_data.items():
        setattr(event, field, value)
    try:
        with transaction.atomic():
            event.save()
    except IntegrityError as exc:
        raise ValidationError(
            {'code': 'An event with this code already exists.'}
        ) from exc
    return event


def delete_event(event):
    event.delete()


def add_event_seats(event, seats):
    Event.objects.filter(pk=event.pk).update(
        seats_available=F('seats_available') + seats,
    )
    event.refresh_from_db(fields=('seats_available',))
    return event


def _ensure_code_available(code, exclude_id=None):
    events = Event.objects.filter(code=code)
    if exclude_id is not None:
        events = events.exclude(pk=exclude_id)
    if events.exists():
        raise ValidationError(
            {'code': 'An event with this code already exists.'}
        )
