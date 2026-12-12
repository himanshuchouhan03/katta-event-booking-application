from django.urls import path

from events.views import (
    AddEventSeatsView,
    EventDetailView,
    EventListCreateView,
    EventSearchView,
)

app_name = 'events'

urlpatterns = [
    path('search/', EventSearchView.as_view(), name='search'),
    path('', EventListCreateView.as_view(), name='list-create'),
    path('<int:pk>/add-seats/', AddEventSeatsView.as_view(), name='add-seats'),
    path('<int:pk>/', EventDetailView.as_view(), name='detail'),
]
