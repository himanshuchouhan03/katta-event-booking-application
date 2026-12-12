import pytest
from django.contrib.auth import get_user_model
from rest_framework.response import Response
from rest_framework.test import APIClient, APIRequestFactory, force_authenticate
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole

pytestmark = pytest.mark.django_db


class AdminRoleProtectedTestView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        return Response({'ok': True})


def test_custom_user_email_is_unique():
    user_model = get_user_model()
    assert user_model._meta.get_field('email').unique


def test_custom_user_role_defaults_to_user():
    user_model = get_user_model()
    assert user_model._meta.get_field('role').default == user_model.Role.USER


def test_register_creates_user_and_ignores_client_role():
    response = APIClient().post(
        '/api/auth/register/',
        {
            'username': 'morgan',
            'email': 'morgan@example.com',
            'password': 'G7!v#qL9pR2x',
            'role': 'admin',
        },
        format='json',
    )

    assert response.status_code == 201
    assert response.data == {
        'id': response.data['id'],
        'username': 'morgan',
        'email': 'morgan@example.com',
        'role': 'user',
    }
    assert response.data['role'] == 'user'
    assert get_user_model().objects.get(email='morgan@example.com').role == 'user'


def test_register_rejects_duplicate_email():
    user_model = get_user_model()
    user_model.objects.create_user(
        username='existing',
        email='existing@example.com',
        password='G7!v#qL9pR2x',
    )

    response = APIClient().post(
        '/api/auth/register/',
        {
            'username': 'another',
            'email': 'existing@example.com',
            'password': 'G7!v#qL9pR2x',
        },
        format='json',
    )

    assert response.status_code == 400
    assert response.data == {'error': 'An account with this email already exists.'}


def test_register_rejects_weak_password():
    response = APIClient().post(
        '/api/auth/register/',
        {
            'username': 'morgan',
            'email': 'morgan@example.com',
            'password': 'password',
        },
        format='json',
    )

    assert response.status_code == 400
    assert 'error' in response.data


def test_login_returns_jwt_tokens_and_user_details():
    user_model = get_user_model()
    user_model.objects.create_user(
        username='morgan',
        first_name='Morgan Tester',
        email='morgan@example.com',
        password='G7!v#qL9pR2x',
    )

    response = APIClient().post(
        '/api/auth/login/',
        {'email': 'morgan@example.com', 'password': 'G7!v#qL9pR2x'},
        format='json',
    )

    assert response.status_code == 200
    assert response.data['access']
    assert response.data['refresh']
    assert response.data['user'] == {
        'id': user_model.objects.get(email='morgan@example.com').id,
        'username': 'morgan',
        'role': 'user',
    }


def test_login_rejects_wrong_password():
    get_user_model().objects.create_user(
        username='morgan',
        email='morgan@example.com',
        password='G7!v#qL9pR2x',
    )

    response = APIClient().post(
        '/api/auth/login/',
        {'email': 'morgan@example.com', 'password': 'wrong-password'},
        format='json',
    )

    assert response.status_code == 401
    assert response.data == {'error': 'Invalid email or password'}


def test_protected_endpoint_returns_401_without_token():
    request = APIRequestFactory().get('/api/test/admin/')
    response = AdminRoleProtectedTestView.as_view()(request)

    assert response.status_code == 401
    assert 'error' in response.data


def test_non_admin_gets_403_from_admin_endpoint():
    user = get_user_model().objects.create_user(
        username='regular',
        email='regular@example.com',
        password='G7!v#qL9pR2x',
    )
    request = APIRequestFactory().get('/api/test/admin/')
    force_authenticate(request, user=user)
    response = AdminRoleProtectedTestView.as_view()(request)

    assert response.status_code == 403
    assert 'error' in response.data
