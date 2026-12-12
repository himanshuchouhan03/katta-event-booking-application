from django.contrib.auth import get_user_model


def test_custom_user_email_is_unique():
    user_model = get_user_model()
    assert user_model._meta.get_field('email').unique


def test_custom_user_role_defaults_to_user():
    user_model = get_user_model()
    assert user_model._meta.get_field('role').default == user_model.Role.USER
