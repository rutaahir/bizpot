import random
import string
from datetime import timedelta
from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework_simplejwt.tokens import RefreshToken
from apps.accounts.models import LoginHistory, OtpVerification, User, UserSession
from apps.core.views import log_audit


MAX_FAILED_ATTEMPTS = 5
LOCK_MINUTES = 15


def get_client_ip(request):
    ip = request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR', '127.0.0.1'))
    if ip and ',' in ip:
        ip = ip.split(',')[0].strip()
    return ip or '127.0.0.1'


def generate_otp_code(length=6):
    return ''.join(random.choices(string.digits, k=length))


def issue_otp(email: str, purpose: str = 'verify_email', user: User = None) -> OtpVerification:
    code = generate_otp_code(6)
    otp = OtpVerification.objects.create(
        user=user,
        email=email,
        code=code,
        purpose=purpose,
        expires_at=timezone.now() + timedelta(minutes=15),
    )
    subject = f"BizPot Verification Code: {code}"
    body = f"Your BizPot {purpose.replace('_', ' ')} OTP is {code}. It expires in 15 minutes."
    try:
        send_mail(subject, body, settings.DEFAULT_FROM_EMAIL, [email], fail_silently=True)
    except Exception:
        pass
    return otp


def create_tokens_and_session(user: User, request, remember_me: bool = True, device_name: str = 'Web Browser'):
    refresh = RefreshToken.for_user(user)
    if not remember_me:
        refresh.set_exp(lifetime=timedelta(hours=12))
    jti = str(refresh.get('jti', ''))
    ip = get_client_ip(request)
    ua = request.META.get('HTTP_USER_AGENT', '')[:500]
    UserSession.objects.create(
        user=user,
        refresh_jti=jti,
        device_name=device_name or 'Web Browser',
        user_agent=ua,
        ip_address=ip,
        remember_me=remember_me,
        is_active=True,
        expires_at=timezone.now() + (timedelta(days=14) if remember_me else timedelta(hours=12)),
    )
    return {
        'access': str(refresh.access_token),
        'refresh': str(refresh),
    }


def authenticate_user(identifier: str, password: str, request, remember_me: bool = True, device_name: str = 'Web Browser'):
    ip = get_client_ip(request)
    ua = request.META.get('HTTP_USER_AGENT', '')[:500]

    # Support email or external_id or partial demo alias
    user = User.objects.filter(email__iexact=identifier, is_deleted=False).first()
    if not user:
        user = User.objects.filter(external_id__iexact=identifier, is_deleted=False).first()

    if not user:
        LoginHistory.objects.create(
            email_attempted=identifier,
            ip_address=ip,
            user_agent=ua,
            device_name=device_name,
            success=False,
            failure_reason='User not found',
        )
        return None, 'Invalid credentials.'

    if user.is_locked:
        LoginHistory.objects.create(
            user=user,
            email_attempted=user.email,
            ip_address=ip,
            user_agent=ua,
            device_name=device_name,
            success=False,
            failure_reason='Account temporarily locked',
        )
        return None, 'Account temporarily locked due to multiple failed attempts. Please try again later or reset password.'

    if user.status == 'Suspended' or not user.is_active:
        return None, 'Account is suspended. Contact support.'

    if not user.check_password(password):
        user.failed_login_attempts += 1
        reason = 'Invalid password'
        if user.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
            user.locked_until = timezone.now() + timedelta(minutes=LOCK_MINUTES)
            reason = f'Account locked for {LOCK_MINUTES}m after {MAX_FAILED_ATTEMPTS} failed attempts'
            log_audit(user.email, user.role, 'Account locked (brute force protection)', user.email, 'critical', ip)
        user.save(update_fields=['failed_login_attempts', 'locked_until'])
        LoginHistory.objects.create(
            user=user,
            email_attempted=user.email,
            ip_address=ip,
            user_agent=ua,
            device_name=device_name,
            success=False,
            failure_reason=reason,
        )
        return None, 'Invalid credentials.'

    # Reset failed attempts on success
    user.failed_login_attempts = 0
    user.locked_until = None
    user.last_login = timezone.now()
    user.save(update_fields=['failed_login_attempts', 'locked_until', 'last_login'])

    LoginHistory.objects.create(
        user=user,
        email_attempted=user.email,
        ip_address=ip,
        user_agent=ua,
        device_name=device_name,
        success=True,
    )
    tokens = create_tokens_and_session(user, request, remember_me=remember_me, device_name=device_name)
    log_audit(user.name or user.email, user.role, 'Signed in', f'Session ({device_name})', 'info', ip)
    return {'user': user, 'tokens': tokens}, None

