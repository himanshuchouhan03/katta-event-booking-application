from io import BytesIO
from datetime import timedelta

import pytest
from PIL import Image
from django.apps import apps
from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.db import models
from django.test import override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from events.models import Event

pytestmark = pytest.mark.django_db


@pytest.fixture
def admin_client():
    user_model = get_user_model()
    user = user_model.objects.create_user(
        username='event-admin',
        email='event-admin@example.com',
        password='G7!v#qL9pR2x',
        role=user_model.Role.ADMIN,
    )
    client = APIClient()
    client.force_authenticate(user=user)
    return client


@pytest.fixture
def user_client():
    user_model = get_user_model()
    user = user_model.objects.create_user(
        username='event-user',
        email='event-user@example.com',
        password='G7!v#qL9pR2x',
    )
    client = APIClient()
    client.force_authenticate(user=user)
    return client


def event_payload(**overrides):
    payload = {
        'code': 'EVT-001',
        'name': 'Jazz Night',
        'venue': 'Grand Arena',
        'category': 'concert',
        'start_datetime': (timezone.now() + timedelta(days=5)).isoformat(),
        'ticket_price': '35.50',
        'seats_available': 40,
        'image_url': 'https://example.com/event.jpg',
    }
    payload.update(overrides)
    return payload


def create_event(client, **overrides):
    response = client.post(
        '/api/events/',
        event_payload(**overrides),
        format='json',
    )
    assert response.status_code == 201
    return response.data


def test_event_model_has_required_field_types_and_unique_code():
    event_model = apps.get_model('events', 'Event')

    assert event_model._meta.get_field('code').unique
    assert isinstance(event_model._meta.get_field('ticket_price'), models.DecimalField)
    assert isinstance(
        event_model._meta.get_field('seats_available'),
        models.PositiveIntegerField,
    )


@pytest.mark.parametrize(
    ('method', 'path', 'data'),
    [
        ('post', '/api/events/', {}),
        ('get', '/api/events/1/', None),
        ('put', '/api/events/1/', {}),
        ('delete', '/api/events/1/', None),
        ('post', '/api/events/1/add-seats/', {'seats': 1}),
    ],
)
def test_all_event_endpoints_require_authentication(method, path, data):
    response = getattr(APIClient(), method)(path, data, format='json')

    assert response.status_code == 401
    assert 'error' in response.data


def test_anonymous_user_can_list_upcoming_events(admin_client):
    event = create_event(admin_client)

    response = APIClient().get('/api/events/')

    assert response.status_code == 200
    assert [item['id'] for item in response.data] == [event['id']]


def test_anonymous_user_can_search_events(admin_client):
    event = create_event(admin_client)

    response = APIClient().get('/api/events/search/', {'name': 'Jazz'})

    assert response.status_code == 200
    assert [item['id'] for item in response.data] == [event['id']]


def test_admin_can_create_event_with_optional_image_url(admin_client):
    payload = event_payload()
    payload.pop('image_url')

    response = admin_client.post('/api/events/', payload, format='json')

    assert response.status_code == 201
    assert response.data['code'] == 'EVT-001'
    assert response.data['name'] == 'Jazz Night'
    assert response.data['venue'] == 'Grand Arena'
    assert response.data['category'] == 'concert'
    assert response.data['ticket_price'] == '35.50'
    assert response.data['seats_available'] == 40
    assert response.data['image_url'] is None


@pytest.mark.parametrize('category', ['concert', 'conference', 'sports', 'theatre'])
def test_event_accepts_each_supported_category(admin_client, category):
    response = admin_client.post(
        '/api/events/',
        event_payload(category=category),
        format='json',
    )

    assert response.status_code == 201
    assert response.data['category'] == category


def test_event_accepts_custom_category(admin_client):
    response = admin_client.post(
        '/api/events/',
        event_payload(category='festival'),
        format='json',
    )

    assert response.status_code == 201
    assert response.data['category'] == 'festival'


def test_admin_can_create_event_with_custom_category_and_uploaded_poster(
    admin_client,
    tmp_path,
):
    image_buffer = BytesIO()
    Image.new('RGB', (1, 1), color='red').save(image_buffer, format='PNG')
    payload = event_payload(category='Community Gathering')
    payload.pop('image_url')
    payload['poster'] = SimpleUploadedFile(
        'community-poster.png',
        image_buffer.getvalue(),
        content_type='image/png',
    )

    with override_settings(MEDIA_ROOT=tmp_path):
        response = admin_client.post('/api/events/', payload, format='multipart')

    assert response.status_code == 201, response.data
    assert response.data['category'] == 'Community Gathering'
    assert response.data['poster'].endswith(
        '/media/event-posters/community-poster.png'
    )


def test_admin_cannot_upload_unsupported_poster_format(admin_client):
    image_buffer = BytesIO()
    Image.new('RGB', (1, 1), color='red').save(image_buffer, format='PNG')
    payload = event_payload()
    payload['poster'] = SimpleUploadedFile(
        'poster.gif',
        image_buffer.getvalue(),
        content_type='image/png',
    )

    response = admin_client.post('/api/events/', payload, format='multipart')

    assert response.status_code == 400


def test_admin_cannot_upload_poster_over_5mb(admin_client):
    image_buffer = BytesIO()
    Image.new('RGB', (1, 1), color='red').save(image_buffer, format='PNG')
    image_content = image_buffer.getvalue()
    oversized_content = image_content + b'\0' * (5 * 1024 * 1024 + 1)
    payload = event_payload()
    payload['poster'] = SimpleUploadedFile(
        'large-poster.png',
        oversized_content,
        content_type='image/png',
    )

    response = admin_client.post('/api/events/', payload, format='multipart')

    assert response.status_code == 400


def test_event_search_accepts_a_custom_category(admin_client):
    event = Event.objects.create(
        code='EVT-CUSTOM',
        name='Comedy Evening',
        venue='Local Theatre',
        category='comedy',
        start_datetime=timezone.now() + timedelta(days=5),
        ticket_price='25.00',
        seats_available=20,
    )

    response = APIClient().get('/api/events/search/', {'category': 'comedy'})

    assert response.status_code == 200
    assert [item['id'] for item in response.data] == [event.id]


def test_event_code_must_be_unique_on_create(admin_client):
    create_event(admin_client)

    response = admin_client.post(
        '/api/events/',
        event_payload(name='Another Jazz Night'),
        format='json',
    )

    assert response.status_code == 400
    assert 'error' in response.data


def test_event_code_update_rejects_another_event_but_allows_same_event(admin_client):
    first = create_event(admin_client)
    second = create_event(
        admin_client,
        code='EVT-002',
        name='Tech Summit',
        category='conference',
    )

    duplicate_response = admin_client.put(
        f"/api/events/{first['id']}/",
        event_payload(code=second['code']),
        format='json',
    )
    same_code_response = admin_client.put(
        f"/api/events/{first['id']}/",
        event_payload(name='Updated Jazz Night'),
        format='json',
    )

    assert duplicate_response.status_code == 400
    assert 'error' in duplicate_response.data
    assert same_code_response.status_code == 200
    assert same_code_response.data['code'] == first['code']
    assert same_code_response.data['name'] == 'Updated Jazz Night'


def test_regular_user_can_list_upcoming_events_in_date_order(admin_client, user_client):
    later = create_event(
        admin_client,
        code='EVT-LATER',
        start_datetime=(timezone.now() + timedelta(days=9)).isoformat(),
    )
    earlier = create_event(
        admin_client,
        code='EVT-EARLIER',
        start_datetime=(timezone.now() + timedelta(days=2)).isoformat(),
    )
    create_event(
        admin_client,
        code='EVT-PAST',
        start_datetime=(timezone.now() - timedelta(days=1)).isoformat(),
    )

    response = user_client.get('/api/events/')

    assert response.status_code == 200
    assert [event['id'] for event in response.data] == [earlier['id'], later['id']]


def test_event_search_filters_all_supported_fields(admin_client, user_client):
    jazz = create_event(
        admin_client,
        code='EVT-JAZZ',
        name='Jazz Night',
        venue='Grand Arena',
        category='concert',
        start_datetime=(timezone.now() + timedelta(days=5)).isoformat(),
        ticket_price='35.50',
    )
    tech = create_event(
        admin_client,
        code='EVT-TECH',
        name='Tech Summit',
        venue='Expo Center',
        category='conference',
        start_datetime=(timezone.now() + timedelta(days=10)).isoformat(),
        ticket_price='120.00',
    )
    day_six = (timezone.now() + timedelta(days=6)).date().isoformat()

    filters = [
        ({'name': 'jazz'}, jazz['id']),
        ({'venue': 'grand'}, jazz['id']),
        ({'category': 'concert'}, jazz['id']),
        ({'date_from': day_six}, tech['id']),
        ({'date_to': day_six}, jazz['id']),
        ({'min_price': '50'}, tech['id']),
        ({'max_price': '50'}, jazz['id']),
    ]

    for query, matching_id in filters:
        response = user_client.get('/api/events/search/', query)

        assert response.status_code == 200
        matching_ids = [event['id'] for event in response.data]
        assert matching_ids == ([] if matching_id is None else [matching_id])


def test_search_route_is_not_treated_as_an_event_id(admin_client, user_client):
    event = create_event(admin_client, code='EVT-SEARCH')

    response = user_client.get('/api/events/search/', {'name': 'Jazz'})

    assert response.status_code == 200
    assert [item['id'] for item in response.data] == [event['id']]


def test_admin_can_add_seats(admin_client):
    event = create_event(admin_client, seats_available=10)

    response = admin_client.post(
        f"/api/events/{event['id']}/add-seats/",
        {'seats': 3},
        format='json',
    )

    assert response.status_code == 200
    assert response.data['seats_available'] == 13


@pytest.mark.parametrize('seats', [0, -1, 1.5, True, 'invalid', None])
def test_add_seats_rejects_non_positive_or_non_integer_values(admin_client, seats):
    event = create_event(admin_client, seats_available=10)

    response = admin_client.post(
        f"/api/events/{event['id']}/add-seats/",
        {'seats': seats},
        format='json',
    )

    assert response.status_code == 400
    assert 'error' in response.data


def test_only_admin_can_create_update_delete_or_add_seats(
    admin_client,
    user_client,
):
    event = create_event(admin_client)
    detail_path = f"/api/events/{event['id']}/"

    responses = [
        user_client.post('/api/events/', event_payload(code='EVT-USER'), format='json'),
        user_client.put(detail_path, event_payload(), format='json'),
        user_client.delete(detail_path),
        user_client.post(f'{detail_path}add-seats/', {'seats': 1}, format='json'),
    ]

    assert [response.status_code for response in responses] == [403, 403, 403, 403]
    assert all('error' in response.data for response in responses)


def test_admin_can_update_and_delete_event(admin_client):
    event = create_event(admin_client)

    update_response = admin_client.put(
        f"/api/events/{event['id']}/",
        event_payload(name='Updated Event'),
        format='json',
    )
    delete_response = admin_client.delete(f"/api/events/{event['id']}/")

    assert update_response.status_code == 200
    assert update_response.data['name'] == 'Updated Event'
    assert delete_response.status_code == 204
