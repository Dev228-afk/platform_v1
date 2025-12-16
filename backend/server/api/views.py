from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, NotAuthenticated
from django.utils import timezone
from datetime import timedelta
from .models import Tenant, Membership, Camera, Incident, Detection, Alert, AuditLog
from .serializers import (
    TenantSerializer, MembershipSerializer, CameraSafeSerializer, CameraAdminSerializer,
    IncidentSerializer, DetectionSerializer, AlertSerializer, AuditLogSerializer
)

class IsAuthenticatedOrReadOnly(permissions.IsAuthenticatedOrReadOnly):
    pass

def get_active_tenant(request):
    tid = (
        getattr(request, "tenant_id", None)
        or request.headers.get("X-Tenant-ID")
        or request.headers.get("x-tenant-id")
        or request.META.get("HTTP_X_TENANT_ID")
    )
    if not tid:
        raise PermissionDenied("Missing X-Tenant-ID header.")
    try:
        return Tenant.objects.get(pk=tid)
    except Tenant.DoesNotExist:
        raise PermissionDenied("Invalid tenant ID.")

def assert_member(request, tenant):
    if not request.user or not request.user.is_authenticated:
        raise NotAuthenticated()
    return Membership.objects.filter(user=request.user, tenant=tenant).exists()

class TenantScopedViewSet(viewsets.ModelViewSet):
    """
    Base ViewSet that filters by tenant={X-Tenant-ID} and sets tenant on create.
    """
    tenant_field = "tenant"   # override if different

    def get_queryset(self):
        tenant = get_active_tenant(self.request)
        if not assert_member(self.request, tenant):
            raise PermissionDenied("Not a member of this tenant.")
        return super().get_queryset().filter(**{self.tenant_field: tenant})

    def perform_create(self, serializer):
        tenant = get_active_tenant(self.request)
        if not assert_member(self.request, tenant):
            raise PermissionDenied("Not a member of this tenant.")
        serializer.save(**{self.tenant_field: tenant})

class TenantViewSet(viewsets.ModelViewSet):
    queryset = Tenant.objects.all()
    serializer_class = TenantSerializer
    permission_classes = [permissions.IsAuthenticated]

class MembershipViewSet(TenantScopedViewSet):
    queryset = Membership.objects.all()
    serializer_class = MembershipSerializer
    permission_classes = [permissions.IsAuthenticated]

class CameraViewSet(viewsets.ViewSet):
    """
    Camera ViewSet - returns mock data for demo purposes
    """
    permission_classes = [permissions.AllowAny]
    
    def list(self, request):
        now = timezone.now()
        cameras = [
            {
                "id": "1",
                "name": "Entrance Camera",
                "location": "Front Door",
                "status": "online",
                "resolution": "1080p",
                "rtspUrl": "rtsp://example.com/cam1",
                "thumbnail": "/api/placeholder/cam-entrance.jpg",
                "lastFrame": (now - timedelta(seconds=5)).isoformat(),
                "zone": "Home"
            },
            {
                "id": "2",
                "name": "Parking Lot A",
                "location": "Parking Area",
                "status": "online",
                "resolution": "720p",
                "rtspUrl": "rtsp://example.com/cam2",
                "thumbnail": "/api/placeholder/cam-parking.jpg",
                "lastFrame": (now - timedelta(seconds=10)).isoformat(),
                "zone": "Shared"
            },
            {
                "id": "3",
                "name": "Interior Lobby",
                "location": "Building Lobby",
                "status": "online",
                "resolution": "1080p",
                "rtspUrl": "rtsp://example.com/cam3",
                "thumbnail": "/api/placeholder/cam-lobby.jpg",
                "lastFrame": (now - timedelta(seconds=3)).isoformat(),
                "zone": "Home"
            },
            {
                "id": "4",
                "name": "Backyard Camera",
                "location": "Back Yard",
                "status": "offline",
                "resolution": "720p",
                "rtspUrl": "rtsp://example.com/cam4",
                "thumbnail": "/api/placeholder/cam-backyard.jpg",
                "lastFrame": (now - timedelta(hours=2)).isoformat(),
                "zone": "Home"
            },
            {
                "id": "5",
                "name": "Street View Cam",
                "location": "Street Corner",
                "status": "online",
                "resolution": "4K",
                "rtspUrl": "rtsp://example.com/cam5",
                "thumbnail": "/api/placeholder/cam-street.jpg",
                "lastFrame": (now - timedelta(seconds=8)).isoformat(),
                "zone": "Street"
            },
        ]
        return Response(cameras)
    
    def create(self, request):
        # Mock create camera
        new_camera = {
            "id": str(10 + 1),
            "name": request.data.get("name", "New Camera"),
            "location": request.data.get("location", "Unknown"),
            "status": "offline",
            "resolution": request.data.get("resolution", "1080p"),
            "rtspUrl": request.data.get("rtspUrl", ""),
            "thumbnail": "/api/placeholder/cam-new.jpg",
            "lastFrame": None,
            "zone": request.data.get("zone", "Home")
        }
        return Response(new_camera, status=201)
    
    def destroy(self, request, pk=None):
        # Mock delete camera
        return Response(status=204)

class IncidentViewSet(viewsets.ViewSet):
    """
    Incident ViewSet - returns mock data for demo purposes
    """
    permission_classes = [permissions.AllowAny]
    
    def list(self, request):
        now = timezone.now()
        # Mock incidents data
        incidents = [
            {
                "id": 1,
                "type": "Fire",
                "location": "Building A - Floor 2",
                "entity": "Unknown Person #1",
                "confidence": 92,
                "timestamp": (now - timedelta(minutes=15)).isoformat(),
                "zone": "Home"
            },
            {
                "id": 2,
                "type": "Intrusion",
                "location": "Parking Lot B",
                "entity": "Vehicle ABC-123",
                "confidence": 87,
                "timestamp": (now - timedelta(hours=2)).isoformat(),
                "zone": "Shared"
            },
            {
                "id": 3,
                "type": "Violence",
                "location": "Main Entrance",
                "entity": "John Doe",
                "confidence": 78,
                "timestamp": (now - timedelta(hours=5)).isoformat(),
                "zone": "Street"
            },
            {
                "id": 4,
                "type": "Crash",
                "location": "Highway Cam 1",
                "entity": "Unknown Vehicle",
                "confidence": 95,
                "timestamp": (now - timedelta(days=1)).isoformat(),
                "zone": "Street"
            },
            {
                "id": 5,
                "type": "Fire",
                "location": "Kitchen Area",
                "entity": "Smoke Detected",
                "confidence": 88,
                "timestamp": (now - timedelta(days=1, hours=3)).isoformat(),
                "zone": "Home"
            },
        ]
        
        # Apply filters if provided
        incident_type = request.query_params.get('type')
        zone = request.query_params.get('zone')
        search = request.query_params.get('search')
        
        if incident_type:
            incidents = [i for i in incidents if i['type'].lower() == incident_type.lower()]
        if zone:
            incidents = [i for i in incidents if i['zone'].lower() == zone.lower()]
        if search:
            search_lower = search.lower()
            incidents = [i for i in incidents if 
                search_lower in i['type'].lower() or 
                search_lower in i['location'].lower() or 
                search_lower in i['entity'].lower()
            ]
        
        return Response(incidents)
    
    def retrieve(self, request, pk=None):
        now = timezone.now()
        # Return detailed mock incident
        incident = {
            "id": int(pk) if pk else 1,
            "type": "Fire",
            "location": "Building A - Floor 2",
            "entity": "Unknown Person #1",
            "confidence": 92,
            "timestamp": (now - timedelta(minutes=15)).isoformat(),
            "zone": "Home",
            "entityMatchSuggestion": "Bob Smith",
            "entityMatchConfidence": 78,
            "snapshotUrl": "/api/placeholder/incident-snapshot.jpg",
            "timeline": [
                {"time": "14:30:00", "event": "Motion detected"},
                {"time": "14:30:05", "event": "Person identified"},
                {"time": "14:30:10", "event": "Fire detected"},
                {"time": "14:30:15", "event": "Alert triggered"},
            ],
            "acknowledgedAt": None,
            "resolvedAt": None
        }
        return Response(incident)
    
    @action(detail=True, methods=['post'], url_path='ack')
    def acknowledge(self, request, pk=None):
        """Acknowledge an incident"""
        now = timezone.now()
        return Response({
            "id": int(pk) if pk else 1,
            "acknowledgedAt": now.isoformat(),
            "acknowledgedBy": request.user.username if request.user.is_authenticated else "anonymous"
        })

class DetectionViewSet(TenantScopedViewSet):
    queryset = Detection.objects.all()
    serializer_class = DetectionSerializer
    permission_classes = [permissions.IsAuthenticated]

class AlertViewSet(TenantScopedViewSet):
    queryset = Alert.objects.all()
    serializer_class = AlertSerializer
    permission_classes = [permissions.IsAuthenticated]

class AuditLogViewSet(TenantScopedViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    permission_classes = [permissions.IsAuthenticated]


class DashboardSummaryView(APIView):
    """
    Dashboard summary endpoint - returns mock data for now.
    In production, this would aggregate real data from the database.
    """
    permission_classes = [permissions.AllowAny]  # Allow any for demo purposes

    def get(self, request):
        # Return mock dashboard data that the frontend expects
        now = timezone.now()
        
        # Mock recent alerts - type must be lowercase to match AlertCard component
        recent_alerts = [
            {
                "id": 1,
                "type": "fire",
                "location": "Entrance Camera",
                "entity": "Bob",
                "confidence": 92,
                "timestamp": (now - timedelta(minutes=5)).isoformat(),
            },
            {
                "id": 2,
                "type": "intrusion",
                "location": "Parking Lot B",
                "entity": "Vehicle ABC-123",
                "confidence": 87,
                "timestamp": (now - timedelta(minutes=15)).isoformat(),
            },
            {
                "id": 3,
                "type": "violence",
                "location": "Building A",
                "entity": "John Doe",
                "confidence": 78,
                "timestamp": (now - timedelta(hours=1)).isoformat(),
            },
        ]
        
        # Anomaly breakdown - percentage as decimal (0.25 = 25%)
        anomaly_breakdown = [
            {"type": "Fire", "percentage": 0.25},
            {"type": "Intrusion", "percentage": 0.40},
            {"type": "Violence", "percentage": 0.20},
            {"type": "Crash", "percentage": 0.15},
        ]
        
        # Latency series data for chart
        latency_series = []
        for i in range(24):
            hour_time = now - timedelta(hours=23-i)
            latency_series.append({
                "time": hour_time.strftime("%H:00"),
                "latencyMs": 50 + (i * 3 + 10) % 80,
            })
        
        # Mock cameras data for dashboard - status must be "active" or "offline"
        cameras = [
            {"id": "1", "name": "Entrance Cam", "location": "Entrance", "status": "active"},
            {"id": "2", "name": "Parking Lot A", "location": "Parking", "status": "active"},
            {"id": "3", "name": "Interior Lobby", "location": "Interior", "status": "active"},
            {"id": "4", "name": "Street View", "location": "Street", "status": "active"},
            {"id": "5", "name": "Backyard Cam", "location": "Exterior", "status": "offline"},
        ]
        
        # Known entities
        known_entities = [
            {"id": "1", "name": "Bob Smith", "type": "person"},
            {"id": "2", "name": "Jane Doe", "type": "person"},
            {"id": "3", "name": "Max", "type": "pet"},
            {"id": "4", "name": "Tesla Model 3", "type": "vehicle"},
        ]
        
        # Watchlist
        watchlist = [
            {"id": "w1", "name": "Unknown Male #1", "type": "person"},
            {"id": "w2", "name": "Suspicious Vehicle", "type": "vehicle"},
        ]
        
        # Community activity
        community_activity = [
            {"id": "c1", "message": "New member joined the community", "occurredAt": (now - timedelta(hours=2)).isoformat()},
            {"id": "c2", "message": "Camera shared: Street View Cam", "occurredAt": (now - timedelta(hours=5)).isoformat()},
            {"id": "c3", "message": "Zone boundaries updated", "occurredAt": (now - timedelta(days=1)).isoformat()},
        ]
        
        return Response({
            "incidentsToday": 12,
            "incidentsWeek": 67,
            "incidentsMonth": 234,
            "detectionAccuracy": 94.5,
            "systemUptime": 99.8,
            "framesProcessedToday": 1250000,
            "anomalyBreakdown": anomaly_breakdown,
            "latencySeries": latency_series,
            "recentAlerts": recent_alerts,
            "cameras": cameras,
            "knownEntities": known_entities,
            "watchlist": watchlist,
            "communityActivity": community_activity,
        })


class EntityViewSet(viewsets.ViewSet):
    """
    Entity ViewSet - manages known entities (people, vehicles, etc.)
    """
    permission_classes = [permissions.AllowAny]
    
    def list(self, request):
        # Mock entities data
        entities = [
            {
                "id": "1",
                "name": "Bob Smith",
                "type": "person",
                "label": "resident",
                "thumbnail": "/api/placeholder/entity-1.jpg",
                "createdAt": "2025-01-15T10:30:00Z",
                "lastSeen": "2025-11-29T14:22:00Z",
                "detectionCount": 156
            },
            {
                "id": "2",
                "name": "Jane Doe",
                "type": "person",
                "label": "visitor",
                "thumbnail": "/api/placeholder/entity-2.jpg",
                "createdAt": "2025-03-20T08:15:00Z",
                "lastSeen": "2025-11-28T16:45:00Z",
                "detectionCount": 42
            },
            {
                "id": "3",
                "name": "Vehicle ABC-123",
                "type": "vehicle",
                "label": "delivery",
                "thumbnail": "/api/placeholder/entity-3.jpg",
                "createdAt": "2025-02-10T12:00:00Z",
                "lastSeen": "2025-11-29T09:30:00Z",
                "detectionCount": 89
            },
            {
                "id": "4",
                "name": "Max (Dog)",
                "type": "animal",
                "label": "pet",
                "thumbnail": "/api/placeholder/entity-4.jpg",
                "createdAt": "2025-04-05T15:20:00Z",
                "lastSeen": "2025-11-29T11:00:00Z",
                "detectionCount": 234
            },
        ]
        
        # Apply filters
        entity_type = request.query_params.get('type')
        label = request.query_params.get('label')
        search = request.query_params.get('search')
        
        if entity_type:
            entities = [e for e in entities if e['type'] == entity_type]
        if label:
            entities = [e for e in entities if e['label'] == label]
        if search:
            search_lower = search.lower()
            entities = [e for e in entities if search_lower in e['name'].lower()]
        
        return Response(entities)
    
    def create(self, request):
        # Mock create entity
        new_entity = {
            "id": str(len(request.data) + 10),
            "name": request.data.get("name", "New Entity"),
            "type": request.data.get("type", "person"),
            "label": request.data.get("label", "unknown"),
            "thumbnail": "/api/placeholder/new-entity.jpg",
            "createdAt": timezone.now().isoformat(),
            "lastSeen": None,
            "detectionCount": 0
        }
        return Response(new_entity, status=201)
    
    def destroy(self, request, pk=None):
        # Mock delete entity
        return Response(status=204)


class CommunityMembersView(APIView):
    """
    Community members endpoint
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        members = [
            {
                "id": "1",
                "name": "John Anderson",
                "email": "john@example.com",
                "role": "admin",
                "joinedAt": "2025-01-01T00:00:00Z",
                "avatar": "/api/placeholder/avatar-1.jpg",
                "status": "active"
            },
            {
                "id": "2",
                "name": "Sarah Miller",
                "email": "sarah@example.com",
                "role": "member",
                "joinedAt": "2025-02-15T00:00:00Z",
                "avatar": "/api/placeholder/avatar-2.jpg",
                "status": "active"
            },
            {
                "id": "3",
                "name": "Mike Johnson",
                "email": "mike@example.com",
                "role": "member",
                "joinedAt": "2025-03-20T00:00:00Z",
                "avatar": "/api/placeholder/avatar-3.jpg",
                "status": "pending"
            },
        ]
        return Response(members)
    
    def delete(self, request, pk=None):
        return Response(status=204)


class SharedCamerasView(APIView):
    """
    Shared cameras in the community
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        cameras = [
            {
                "id": "1",
                "name": "Street Corner Cam",
                "owner": "John Anderson",
                "zone": "Street",
                "status": "online",
                "sharedWith": ["all"],
                "thumbnail": "/api/placeholder/cam-1.jpg"
            },
            {
                "id": "2",
                "name": "Park Entrance",
                "owner": "Sarah Miller",
                "zone": "Shared",
                "status": "online",
                "sharedWith": ["all"],
                "thumbnail": "/api/placeholder/cam-2.jpg"
            },
            {
                "id": "3",
                "name": "Parking Area B",
                "owner": "Mike Johnson",
                "zone": "Shared",
                "status": "offline",
                "sharedWith": ["John Anderson", "Sarah Miller"],
                "thumbnail": "/api/placeholder/cam-3.jpg"
            },
        ]
        return Response(cameras)


class ZonesView(APIView):
    """
    Community zones configuration
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        zones = [
            {
                "id": "1",
                "name": "Home",
                "description": "Private residential areas",
                "color": "#22c55e",
                "cameraCount": 4,
                "alertsEnabled": True
            },
            {
                "id": "2",
                "name": "Shared",
                "description": "Common community areas",
                "color": "#3b82f6",
                "cameraCount": 6,
                "alertsEnabled": True
            },
            {
                "id": "3",
                "name": "Street",
                "description": "Public street view areas",
                "color": "#f59e0b",
                "cameraCount": 3,
                "alertsEnabled": False
            },
        ]
        return Response(zones)


class CommunityAuditView(APIView):
    """
    Community audit log
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        now = timezone.now()
        audit_logs = [
            {
                "id": "1",
                "action": "member_joined",
                "actor": "Sarah Miller",
                "target": None,
                "timestamp": (now - timedelta(hours=2)).isoformat(),
                "details": "New member joined the community"
            },
            {
                "id": "2",
                "action": "camera_shared",
                "actor": "John Anderson",
                "target": "Street Corner Cam",
                "timestamp": (now - timedelta(hours=5)).isoformat(),
                "details": "Camera shared with all community members"
            },
            {
                "id": "3",
                "action": "zone_updated",
                "actor": "Admin",
                "target": "Shared Zone",
                "timestamp": (now - timedelta(days=1)).isoformat(),
                "details": "Zone boundaries updated"
            },
            {
                "id": "4",
                "action": "alert_acknowledged",
                "actor": "Mike Johnson",
                "target": "Incident #1234",
                "timestamp": (now - timedelta(days=1, hours=3)).isoformat(),
                "details": "Fire alert acknowledged and resolved"
            },
        ]
        return Response(audit_logs)


class ReportsAnalyticsView(APIView):
    """
    Reports and analytics data - matches frontend AnalyticsResponse type
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        now = timezone.now()
        
        # Date range
        date_range = {
            "start": (now - timedelta(days=7)).strftime("%Y-%m-%d"),
            "end": now.strftime("%Y-%m-%d")
        }
        
        # Incidents per day for the past 7 days
        incidents_per_day = []
        for i in range(7):
            date = now - timedelta(days=6-i)
            incidents_per_day.append({
                "day": date.strftime("%a"),
                "incidents": 8 + (i * 3 + 5) % 15
            })
        
        # Incident breakdown with percentages
        incident_breakdown = [
            {"name": "Fire", "value": 25, "percentage": 0.25},
            {"name": "Intrusion", "value": 40, "percentage": 0.40},
            {"name": "Violence", "value": 20, "percentage": 0.20},
            {"name": "Crash", "value": 15, "percentage": 0.15},
        ]
        
        # Response trends by month
        response_trends = [
            {"month": "Jul", "time": 5.2},
            {"month": "Aug", "time": 4.8},
            {"month": "Sep", "time": 4.5},
            {"month": "Oct", "time": 4.2},
            {"month": "Nov", "time": 3.9},
        ]
        
        # Key insights
        key_insights = [
            "Fire incidents decreased by 15% compared to last month",
            "Average response time improved to 3.9 minutes",
            "Intrusion detection accuracy increased to 94.5%",
            "Peak incident hours: 6PM - 10PM",
            "Most active zone: Shared areas (40% of all incidents)"
        ]
        
        return Response({
            "dateRange": date_range,
            "incidentsPerDay": incidents_per_day,
            "incidentBreakdown": incident_breakdown,
            "responseTrends": response_trends,
            "keyInsights": key_insights
        })


class SettingsProfileView(APIView):
    """
    User profile settings
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        # Return mock profile or actual user data
        if request.user.is_authenticated:
            return Response({
                "fullName": request.user.get_full_name() or request.user.username,
                "email": request.user.email or "user@example.com"
            })
        return Response({
            "fullName": "Test User",
            "email": "test@example.com"
        })
    
    def put(self, request):
        # Mock update - in production would update user model
        return Response({
            "fullName": request.data.get("fullName", "Test User"),
            "email": request.data.get("email", "test@example.com")
        })


class SettingsNotificationsView(APIView):
    """
    Notification settings
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        return Response({
            "email": True,
            "push": True,
            "sms": False
        })
    
    def put(self, request):
        return Response({
            "email": request.data.get("email", True),
            "push": request.data.get("push", True),
            "sms": request.data.get("sms", False)
        })


class SettingsPrivacyView(APIView):
    """
    Privacy settings
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        return Response({
            "retentionDays": 30,
            "blurFacesSharedVideo": True,
            "entityConsentRequired": False
        })
    
    def put(self, request):
        return Response({
            "retentionDays": request.data.get("retentionDays", 30),
            "blurFacesSharedVideo": request.data.get("blurFacesSharedVideo", True),
            "entityConsentRequired": request.data.get("entityConsentRequired", False)
        })


class SettingsSystemView(APIView):
    """
    System settings
    """
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        return Response({
            "alertSensitivity": "medium",
            "dataRetentionDays": "30",
            "audioDetection": False
        })
    
    def put(self, request):
        return Response({
            "alertSensitivity": request.data.get("alertSensitivity", "medium"),
            "dataRetentionDays": request.data.get("dataRetentionDays", "30"),
            "audioDetection": request.data.get("audioDetection", False)
        })
