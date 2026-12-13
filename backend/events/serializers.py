from decimal import Decimal
from pathlib import Path

from rest_framework import serializers

from events.models import Event
from events.services import create_event, update_event

MAX_POSTER_SIZE = 5 * 1024 * 1024
ALLOWED_POSTER_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp'}


class EventSerializer(serializers.ModelSerializer):
    poster = serializers.ImageField(required=False, allow_null=True)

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
            'poster',
        )
        read_only_fields = ('id',)

    def validate_category(self, value):
        category = value.strip()
        if not category:
            raise serializers.ValidationError('A category is required.')
        return category

    def validate_poster(self, value):
        if value.size > MAX_POSTER_SIZE:
            raise serializers.ValidationError('Poster images must be 5 MB or smaller.')
        if Path(value.name).suffix.lower() not in ALLOWED_POSTER_EXTENSIONS:
            raise serializers.ValidationError(
                'Poster images must be PNG, JPG, or WebP.'
            )
        return value

    def create(self, validated_data):
        return create_event(validated_data)

    def update(self, instance, validated_data):
        return update_event(instance, validated_data)


class EventSearchSerializer(serializers.Serializer):
    name = serializers.CharField(required=False)
    venue = serializers.CharField(required=False)
    category = serializers.CharField(max_length=50, required=False)
    date_from = serializers.DateField(required=False)
    date_to = serializers.DateField(required=False)
    min_price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal('0'),
        required=False,
    )
    max_price = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal('0'),
        required=False,
    )

    def validate(self, attrs):
        date_from = attrs.get('date_from')
        date_to = attrs.get('date_to')
        if date_from and date_to and date_from > date_to:
            raise serializers.ValidationError(
                {'date_to': 'End date must be on or after start date.'}
            )

        min_price = attrs.get('min_price')
        max_price = attrs.get('max_price')
        if min_price is not None and max_price is not None and min_price > max_price:
            raise serializers.ValidationError(
                {'max_price': 'Maximum price must be at least minimum price.'}
            )
        return attrs


class AddSeatsSerializer(serializers.Serializer):
    seats = serializers.IntegerField(min_value=1)

    def to_internal_value(self, data):
        seats = data.get('seats') if isinstance(data, dict) else None
        if isinstance(seats, bool) or isinstance(seats, float):
            raise serializers.ValidationError(
                {'seats': 'A whole number of seats is required.'}
            )
        return super().to_internal_value(data)
