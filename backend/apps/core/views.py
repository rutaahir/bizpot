import io
import mimetypes
import os
from PIL import Image
from django.core.cache import cache
from django.core.files.base import ContentFile
from django.db import connection
from django.db.models import Q
from django.http import FileResponse
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.models import AuditLog, MediaFile, MediaFolder, SystemLog
from apps.core.permissions import IsAdminRole
from apps.core.serializers import (
    AuditLogSerializer,
    MediaFileSerializer,
    MediaFolderSerializer,
    SystemLogSerializer,
)


def log_audit(actor: str, actor_role: str, action: str, entity: str, severity: str = 'info', ip: str = '127.0.0.1', entity_id: str = '', metadata: dict = None):
    return AuditLog.objects.create(
        actor=actor or 'System',
        actor_role=actor_role or 'System',
        action=action,
        entity=entity,
        entity_id=str(entity_id or ''),
        ip=ip or '127.0.0.1',
        severity=severity,
        metadata=metadata or {},
    )


class HealthCheckView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        db_ok = True
        try:
            with connection.cursor() as cursor:
                cursor.execute('SELECT 1')
                cursor.fetchone()
        except Exception:
            db_ok = False

        cache_ok = True
        try:
            cache.set('health_ping', 'pong', 10)
            cache_ok = cache.get('health_ping') == 'pong'
        except Exception:
            cache_ok = False

        overall = db_ok and cache_ok
        return Response(
            {
                'success': overall,
                'status': 'healthy' if overall else 'degraded',
                'database': 'sqlite:ok' if db_ok else 'error',
                'cache': 'ok' if cache_ok else 'error',
                'timestamp': timezone.now().isoformat(),
                'version': '1.0.0',
            },
            status=status.HTTP_200_OK if overall else status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class AuditLogViewSet(viewsets.ModelViewSet):
    queryset = AuditLog.objects.all()
    serializer_class = AuditLogSerializer
    filterset_fields = ['severity', 'actor_role']
    search_fields = ['actor', 'action', 'entity', 'ip']
    ordering_fields = ['created_at', 'severity']

    def get_permissions(self):
        if self.action in ['create']:
            return [AllowAny()]
        return [AllowAny()]

    def perform_create(self, serializer):
        ip = self.request.META.get('REMOTE_ADDR', '127.0.0.1')
        serializer.save(ip=ip)


class SystemLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SystemLog.objects.all()
    serializer_class = SystemLogSerializer
    permission_classes = [IsAdminRole]
    filterset_fields = ['level', 'category', 'method', 'status_code']
    search_fields = ['message', 'path', 'user_id']


class MediaFolderViewSet(viewsets.ModelViewSet):
    queryset = MediaFolder.objects.all()
    serializer_class = MediaFolderSerializer
    permission_classes = [IsAuthenticated]
    search_fields = ['name', 'slug']


class MediaFileViewSet(viewsets.ModelViewSet):
    queryset = MediaFile.objects.all()
    serializer_class = MediaFileSerializer
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    filterset_fields = ['file_type', 'folder', 'is_public']
    search_fields = ['title', 'alt_text', 'mime_type']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [AllowAny()]

    def get_queryset(self):
        if self.request.query_params.get('include_deleted') == 'true':
            return MediaFile.all_objects.all()
        return MediaFile.objects.all()

    def perform_create(self, serializer):
        uploaded_file = self.request.FILES.get('file')
        user_id = str(self.request.user.id) if self.request.user.is_authenticated else ''
        mime, _ = mimetypes.guess_type(uploaded_file.name) if uploaded_file else ('', None)
        mime = mime or (getattr(uploaded_file, 'content_type', '') or 'application/octet-stream')
        size_bytes = getattr(uploaded_file, 'size', 0)

        file_type = 'other'
        if mime.startswith('image/'):
            file_type = 'image'
        elif mime.startswith('video/'):
            file_type = 'video'
        elif mime in ('application/pdf', 'application/msword') or 'document' in mime or 'text/' in mime:
            file_type = 'document'

        instance = serializer.save(
            uploaded_by_id=user_id,
            mime_type=mime,
            size_bytes=size_bytes,
            file_type=file_type,
            title=serializer.validated_data.get('title') or (uploaded_file.name if uploaded_file else 'Untitled'),
        )

        # Generate thumbnail and read dimensions for images
        if file_type == 'image' and instance.file:
            try:
                img = Image.open(instance.file)
                instance.width, instance.height = img.size
                img.thumbnail((360, 360))
                if img.mode in ('RGBA', 'P'):
                    img = img.convert('RGB')
                thumb_io = io.BytesIO()
                img.save(thumb_io, format='JPEG', quality=82, optimize=True)
                thumb_name = f"thumb_{os.path.splitext(os.path.basename(instance.file.name))[0]}.jpg"
                instance.thumbnail.save(thumb_name, ContentFile(thumb_io.getvalue()), save=False)
                instance.save(update_fields=['width', 'height', 'thumbnail'])
            except Exception:
                pass

    @action(detail=True, methods=['post'])
    def restore(self, request, pk=None):
        obj = MediaFile.all_objects.get(pk=pk)
        obj.restore()
        return Response({'success': True, 'message': 'Media restored', 'data': MediaFileSerializer(obj, context={'request': request}).data})

    @action(detail=False, methods=['post'])
    def bulk_delete(self, request):
        ids = request.data.get('ids', [])
        MediaFile.objects.filter(id__in=ids).delete()
        return Response({'success': True, 'deleted_count': len(ids)})


class GlobalSearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        q = (request.query_params.get('q') or '').strip()
        city = (request.query_params.get('city') or '').strip()
        if not q:
            return Response({'listings': [], 'services': [], 'products': [], 'jobs': [], 'events': [], 'offers': [], 'categories': []})

        from apps.directory.models import Category, EventItem, JobItem, Listing, OfferItem, ProductItem, ServiceItem

        listings_qs = Listing.objects.filter(Q(name__icontains=q) | Q(tagline__icontains=q) | Q(area__icontains=q) | Q(about__icontains=q))
        if city:
            listings_qs = listings_qs.filter(city__iexact=city)

        services_qs = ServiceItem.objects.filter(Q(title__icontains=q) | Q(description__icontains=q) | Q(category__icontains=q))
        products_qs = ProductItem.objects.filter(Q(title__icontains=q) | Q(description__icontains=q) | Q(category__icontains=q))
        jobs_qs = JobItem.objects.filter(Q(title__icontains=q) | Q(company_name__icontains=q) | Q(location__icontains=q))
        events_qs = EventItem.objects.filter(Q(title__icontains=q) | Q(venue__icontains=q) | Q(category__icontains=q))
        offers_qs = OfferItem.objects.filter(Q(title__icontains=q) | Q(subtitle__icontains=q) | Q(vendor_name__icontains=q))
        categories_qs = Category.objects.filter(Q(name__icontains=q) | Q(description__icontains=q))

        return Response({
            'listings': [{'id': str(x.id), 'external_id': x.external_id, 'name': x.name, 'city': x.city, 'area': x.area, 'rating': x.rating} for x in listings_qs[:10]],
            'services': [{'id': str(x.id), 'external_id': x.external_id, 'title': x.title, 'price': x.price} for x in services_qs[:8]],
            'products': [{'id': str(x.id), 'external_id': x.external_id, 'title': x.title, 'price': x.price} for x in products_qs[:8]],
            'jobs': [{'id': str(x.id), 'external_id': x.external_id, 'title': x.title, 'companyName': x.company_name} for x in jobs_qs[:8]],
            'events': [{'id': str(x.id), 'external_id': x.external_id, 'title': x.title, 'date': x.date} for x in events_qs[:8]],
            'offers': [{'id': str(x.id), 'external_id': x.external_id, 'title': x.title, 'code': x.code} for x in offers_qs[:8]],
            'categories': [{'id': str(x.id), 'external_id': x.external_id, 'name': x.name, 'slug': x.slug} for x in categories_qs[:8]],
        })


class DatabaseBackupView(APIView):
    permission_classes = [IsAdminRole]

    def get(self, request):
        from django.conf import settings
        db_path = settings.DATABASES['default']['NAME']
        if not os.path.exists(db_path):
            return Response({'success': False, 'message': 'SQLite database file not found'}, status=404)
        log_audit(request.user.name, request.user.role, 'Downloaded SQLite database backup', 'Database', 'warning')
        return FileResponse(open(db_path, 'rb'), as_attachment=True, filename='bizpot_backup.sqlite3')

