from rest_framework import serializers

from bookings.models import Booking
from events.models import Event
from accounts.models import User


class AdminBookingUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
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


class AdminBookingEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = (
            'id',
            'code',
            'name',
            'venue',
            'category',
            'start_datetime',
            'ticket_price',
            'seats_available',
            'image_url',
        )
        read_only_fields = fields


class AdminBookingSerializer(serializers.ModelSerializer):
    user = AdminBookingUserSerializer(read_only=True)
    event = AdminBookingEventSerializer(read_only=True)

    class Meta:
        model = Booking
        fields = (
            'id',
            'user',
            'event',
            'tickets',
            'total_price',
            'booked_at',
            'status',
        )
        read_only_fields = fields


class CreateBookingSerializer(serializers.Serializer):
    tickets = serializers.IntegerField(min_value=1)

    def to_internal_value(self, data):
        tickets = data.get('tickets') if isinstance(data, dict) else None
        if isinstance(tickets, bool) or (
            isinstance(tickets, float) and not tickets.is_integer()
        ):
            raise serializers.ValidationError(
                {'tickets': 'A whole number of tickets is required.'}
            )
        return super().to_internal_value(data)


class BookingSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = (
            'id',
            'user',
            'event',
            'tickets',
            'total_price',
            'booked_at',
            'status',
        )
        read_only_fields = fields
