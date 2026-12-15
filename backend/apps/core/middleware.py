import time
from django.utils.deprecation import MiddlewareMixin


class SecurityHeadersMiddleware(MiddlewareMixin):
    def process_response(self, request, response):
        response['X-Content-Type-Options'] = 'nosniff'
        response['X-XSS-Protection'] = '1; mode=block'
        response['Referrer-Policy'] = 'strict-origin-when-cross-origin'
        response['Permissions-Policy'] = 'geolocation=(self), microphone=()'
        return response


class APILoggingMiddleware(MiddlewareMixin):
    def process_request(self, request):
        request._start_time = time.monotonic()

    def process_response(self, request, response):
        if not request.path.startswith('/api/'):
            return response
        # Skip noisy health checks and fast read-only GET/HEAD/OPTIONS responses
        if request.path.startswith('/api/v1/health'):
            return response
        if request.method in ('GET', 'HEAD', 'OPTIONS') and response.status_code < 400:
            return response
        try:
            from apps.core.models import SystemLog
            duration = (time.monotonic() - getattr(request, '_start_time', time.monotonic())) * 1000
            user_id = str(request.user.id) if getattr(request, 'user', None) and request.user.is_authenticated else ''
            ip = request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR', '127.0.0.1'))
            if ip and ',' in ip:
                ip = ip.split(',')[0].strip()
            level = 'ERROR' if response.status_code >= 500 else ('WARNING' if response.status_code >= 400 else 'INFO')
            SystemLog.objects.create(
                level=level,
                category='api',
                message=f"{request.method} {request.path} -> {response.status_code}",
                method=request.method[:12],
                path=request.path[:500],
                status_code=response.status_code,
                duration_ms=round(duration, 2),
                user_id=user_id,
                ip=ip,
            )
        except Exception:
            pass
        return response

