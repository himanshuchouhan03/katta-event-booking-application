from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole
from bookings.serializers import (
    AdminBookingSerializer,
    BookingSerializer,
    CreateBookingSerializer,
)
from bookings.services import (
    book_event,
    cancel_booking,
    get_all_bookings,
    get_user_bookings,
)


class AdminBookingListView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        bookings = get_all_bookings()
        return Response(AdminBookingSerializer(bookings, many=True).data)


class BookEventView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, event_id):
        serializer = CreateBookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking = book_event(
            user=request.user,
            event_id=event_id,
            tickets=serializer.validated_data['tickets'],
        )
        return Response(
            BookingSerializer(booking).data,
            status=status.HTTP_201_CREATED,
        )


class MyBookingsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        bookings = get_user_bookings(request.user)
        return Response(BookingSerializer(bookings, many=True).data)


class CancelBookingView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id):
        booking = cancel_booking(user=request.user, booking_id=booking_id)
        return Response(BookingSerializer(booking).data)
