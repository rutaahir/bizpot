from rest_framework import serializers
from apps.core.models import AuditLog, MediaFile, MediaFolder, SystemLog


class AuditLogSerializer(serializers.ModelSerializer):
    time = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = [
            'id', 'actor', 'actor_role', 'action', 'entity', 'entity_id',
            'ip', 'severity', 'metadata', 'time', 'created_at',
        ]

    def get_time(self, obj):
        return obj.created_at.strftime('%d %b, %I:%M %p')


class SystemLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = SystemLog
        fields = [
            'id', 'level', 'category', 'message', 'method', 'path',
            'status_code', 'duration_ms', 'user_id', 'ip', 'created_at',
        ]


class MediaFolderSerializer(serializers.ModelSerializer):
    class Meta:
        model = MediaFolder
        fields = ['id', 'name', 'slug', 'parent', 'created_at', 'updated_at']


class MediaFileSerializer(serializers.ModelSerializer):
    title = serializers.CharField(required=False, allow_blank=True, default='')
    url = serializers.SerializerMethodField()
    thumbnail_url = serializers.SerializerMethodField()

    class Meta:
        model = MediaFile
        fields = [
            'id', 'folder', 'title', 'file', 'url', 'thumbnail_url',
            'file_type', 'mime_type', 'size_bytes', 'width', 'height',
            'alt_text', 'uploaded_by_id', 'is_public', 'is_deleted', 'created_at',
        ]
        read_only_fields = ['mime_type', 'size_bytes', 'width', 'height', 'uploaded_by_id']

    def get_url(self, obj):
        request = self.context.get('request')
        if obj.file and hasattr(obj.file, 'url'):
            return request.build_absolute_uri(obj.file.url) if request else obj.file.url
        return ''

    def get_thumbnail_url(self, obj):
        request = self.context.get('request')
        if obj.thumbnail and hasattr(obj.thumbnail, 'url'):
            return request.build_absolute_uri(obj.thumbnail.url) if request else obj.thumbnail.url
        return ''

