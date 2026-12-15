from django.urls import include, path
from rest_framework.routers import DefaultRouter
from apps.core.views import (
    AuditLogViewSet,
    DatabaseBackupView,
    GlobalSearchView,
    HealthCheckView,
    MediaFileViewSet,
    MediaFolderViewSet,
    SystemLogViewSet,
)

router = DefaultRouter()
router.register(r'audit-logs', AuditLogViewSet, basename='audit-logs')
router.register(r'system-logs', SystemLogViewSet, basename='system-logs')
router.register(r'media-folders', MediaFolderViewSet, basename='media-folders')
router.register(r'media', MediaFileViewSet, basename='media')

urlpatterns = [
    path('health/', HealthCheckView.as_view(), name='health-check'),
    path('search/', GlobalSearchView.as_view(), name='global-search'),
    path('backup/', DatabaseBackupView.as_view(), name='database-backup'),
    path('', include(router.urls)),
]

