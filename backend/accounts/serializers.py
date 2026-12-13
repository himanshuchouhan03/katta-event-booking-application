from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers
from rest_framework.exceptions import AuthenticationFailed

from accounts.services import authenticate_user, register_user


class UserSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = get_user_model()
        fields = ('id', 'username', 'email', 'role')
        read_only_fields = fields


class LoginUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = get_user_model()
        fields = ('id', 'username', 'role')
        read_only_fields = fields


class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = get_user_model()
        fields = (
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'role',
            'is_active',
            'is_staff',
            'date_joined',
            'last_login',
        )
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(required=False, max_length=150)
    username = serializers.CharField(required=False, max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        name = attrs.get('name') or attrs.get('username')
        if not name:
            raise serializers.ValidationError(
                {'name': 'Provide a name or username.'}
            )

        email = attrs['email'].strip().lower()
        user_model = get_user_model()
        if user_model.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError(
                {'email': 'An account with this email already exists.'}
            )

        username = attrs.get('username')
        if username:
            username_field = user_model._meta.get_field('username')
            try:
                username_field.run_validators(username)
            except DjangoValidationError as exc:
                raise serializers.ValidationError(
                    {'username': exc.messages}
                ) from exc
            if user_model.objects.filter(username__iexact=username).exists():
                raise serializers.ValidationError(
                    {'username': 'This username is already taken.'}
                )

        candidate = user_model(email=email, first_name=name, username=username or '')
        try:
            validate_password(attrs['password'], user=candidate)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(
                {'password': exc.messages}
            ) from exc

        attrs['name'] = name
        attrs['email'] = email
        return attrs

    def create(self, validated_data):
        return register_user(
            name=validated_data['name'],
            email=validated_data['email'],
            password=validated_data['password'],
            username=validated_data.get('username'),
        )


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, trim_whitespace=False)

    def validate(self, attrs):
        user = authenticate_user(
            email=attrs['email'].strip(),
            password=attrs['password'],
        )
        if user is None:
            raise AuthenticationFailed('Invalid email or password')

        attrs['user'] = user
        return attrs
