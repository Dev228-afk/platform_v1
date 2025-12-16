from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from api.views import (
    TenantViewSet, MembershipViewSet, CameraViewSet, IncidentViewSet,
    DetectionViewSet, AlertViewSet, AuditLogViewSet, DashboardSummaryView,
    EntityViewSet, CommunityMembersView, SharedCamerasView, ZonesView,
    CommunityAuditView, ReportsAnalyticsView,
    SettingsProfileView, SettingsNotificationsView, SettingsPrivacyView, SettingsSystemView
)

from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from api.auth_views import RegisterView


router = DefaultRouter()
router.register(r"tenants", TenantViewSet, basename="tenant")
router.register(r"memberships", MembershipViewSet, basename="membership")
router.register(r"cameras", CameraViewSet, basename="camera")
router.register(r"incidents", IncidentViewSet, basename="incident")
router.register(r"detections", DetectionViewSet, basename="detection")
router.register(r"alerts", AlertViewSet, basename="alert")
router.register(r"audit", AuditLogViewSet, basename="audit")
router.register(r"entities", EntityViewSet, basename="entity")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include(router.urls)),
    # Dashboard endpoint
    path("api/dashboard/summary/", DashboardSummaryView.as_view(), name="dashboard_summary"),
    # Community endpoints
    path("api/community/members/", CommunityMembersView.as_view(), name="community_members"),
    path("api/community/members/<str:pk>/", CommunityMembersView.as_view(), name="community_member_detail"),
    path("api/community/shared-cameras/", SharedCamerasView.as_view(), name="shared_cameras"),
    path("api/community/zones/", ZonesView.as_view(), name="zones"),
    path("api/community/audit/", CommunityAuditView.as_view(), name="community_audit"),
    # Reports endpoint
    path("api/reports/analytics/", ReportsAnalyticsView.as_view(), name="reports_analytics"),
    # Settings endpoints
    path("api/settings/profile/", SettingsProfileView.as_view(), name="settings_profile"),
    path("api/settings/notifications/", SettingsNotificationsView.as_view(), name="settings_notifications"),
    path("api/settings/privacy/", SettingsPrivacyView.as_view(), name="settings_privacy"),
    path("api/settings/system/", SettingsSystemView.as_view(), name="settings_system"),
    # Auth endpoints
    path("api/auth/token/", TokenObtainPairView.as_view(), name="token_obtain_pair"),
    path("api/auth/token/refresh/", TokenRefreshView.as_view(), name="token_refresh"),
    path("api/auth/register/", RegisterView.as_view(), name="register"),
]