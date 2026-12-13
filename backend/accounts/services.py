from uuid import uuid4

from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken


def register_user(*, name, email, password, username=None):
    user_model = get_user_model()
    return user_model.objects.create_user(
        username=username or uuid4().hex,
        first_name=name,
        email=email,
        password=password,
    )


def authenticate_user(*, email, password):
    user_model = get_user_model()
    try:
        user = user_model.objects.get(email__iexact=email)
    except user_model.DoesNotExist:
        return None

    if not user.is_active or not user.check_password(password):
        return None
    return user


def create_auth_tokens(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


def get_admin_user_list():
    user_model = get_user_model()
    return user_model.objects.all().order_by('-date_joined', '-pk')
