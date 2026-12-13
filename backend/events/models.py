from django.core.validators import MinValueValidator
from django.db import models


class Event(models.Model):
    class Category(models.TextChoices):
        CONCERT = 'concert', 'Concert'
        CONFERENCE = 'conference', 'Conference'
        SPORTS = 'sports', 'Sports'
        THEATRE = 'theatre', 'Theatre'

    code = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=200)
    venue = models.CharField(max_length=200)
    category = models.CharField(max_length=50)
    start_datetime = models.DateTimeField()
    ticket_price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(0)],
    )
    seats_available = models.PositiveIntegerField()
    image_url = models.URLField(blank=True, null=True)
    poster = models.ImageField(
        upload_to='event-posters/',
        blank=True,
        null=True,
    )

    def __str__(self):
        return f'{self.name} at {self.venue}'
