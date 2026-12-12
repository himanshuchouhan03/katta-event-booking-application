from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole
from events.serializers import (
    AddSeatsSerializer,
    EventSearchSerializer,
    EventSerializer,
)
from events.services import (
    add_event_seats,
    delete_event,
    get_event,
    list_upcoming_events,
    search_events,
)


class EventListCreateView(APIView):
    def get_permissions(self):
        permission_class = (
            IsAdminRole if self.request.method == 'POST' else IsAuthenticated
        )
        return [permission_class()]

    def get(self, request):
        serializer = EventSerializer(list_upcoming_events(), many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = EventSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = serializer.save()
        return Response(
            EventSerializer(event).data,
            status=status.HTTP_201_CREATED,
        )


class EventSearchView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        filters = EventSearchSerializer(data=request.query_params)
        filters.is_valid(raise_exception=True)
        events = search_events(filters.validated_data)
        return Response(EventSerializer(events, many=True).data)


class EventDetailView(APIView):
    def get_permissions(self):
        permission_class = (
            IsAdminRole
            if self.request.method in {'PUT', 'DELETE'}
            else IsAuthenticated
        )
        return [permission_class()]

    def get(self, request, pk):
        return Response(EventSerializer(get_event(pk)).data)

    def put(self, request, pk):
        event = get_event(pk)
        serializer = EventSerializer(event, data=request.data)
        serializer.is_valid(raise_exception=True)
        updated_event = serializer.save()
        return Response(EventSerializer(updated_event).data)

    def delete(self, request, pk):
        delete_event(get_event(pk))
        return Response(status=status.HTTP_204_NO_CONTENT)


class AddEventSeatsView(APIView):
    permission_classes = [IsAdminRole]

    def post(self, request, pk):
        event = get_event(pk)
        serializer = AddSeatsSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        updated_event = add_event_seats(event, serializer.validated_data['seats'])
        return Response(EventSerializer(updated_event).data)
