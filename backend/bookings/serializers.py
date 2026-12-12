from rest_framework import serializers

from bookings.models import Booking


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
