from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from accounts.views import AdminUserListView
from bookings.views import AdminBookingListView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/', include('bookings.urls')),
    path('api/events/', include('events.urls')),
    path('api/admin/users/', AdminUserListView.as_view(), name='admin-users'),
    path(
        'api/admin/bookings/',
        AdminBookingListView.as_view(),
        name='admin-bookings',
    ),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
