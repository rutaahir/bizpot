from django.db import transaction
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from apps.accounts.models import LoginHistory, RbacPermission, RbacRole, OtpVerification, User, UserSession
from apps.accounts.serializers import (
    ChangePasswordSerializer,
    ForgotPasswordSerializer,
    LoginHistorySerializer,
    LoginSerializer,
    RbacPermissionSerializer,
    RbacRoleSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    UserSerializer,
    UserSessionSerializer,
    VerifyOtpSerializer,
)
from apps.accounts.services import authenticate_user, create_tokens_and_session, get_client_ip, issue_otp
from apps.core.permissions import IsAdminRole
from apps.core.views import log_audit


class RegisterView(APIView):
    permission_classes = [AllowAny]

    @transaction.atomic
    def post(self, request):
        ser = RegisterSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = ser.validated_data
        email = data['email'].lower()

        if User.objects.filter(email__iexact=email).exists():
            return Response({'success': False, 'message': 'An account with this email already exists.'}, status=400)

        full_name = data.get('name') or f"{data.get('first_name', '')} {data.get('last_name', '')}".strip() or data.get('business_name') or email.split('@')[0]
        is_vendor = data.get('role', 'user').startswith('vendor')
        ext_uid = data.get('user_id_handle') or f"usr-{int(timezone.now().timestamp() * 1000)}"
        user = User.objects.create_user(
            email=email,
            password=data['password'],
            external_id=ext_uid,
            first_name=data.get('first_name', ''),
            last_name=data.get('last_name', ''),
            name=full_name,
            phone=data.get('phone', ''),
            city=data.get('city', 'Ahmedabad'),
            role=data.get('role', 'user'),
            status='Pending' if is_vendor else 'Active',
            plan_name='No Plan' if is_vendor else '',
            email_verified=False,
        )

        # If vendor, also create VendorAccount + pending Listing awaiting Super Admin verification
        if is_vendor:
            import time
            import uuid
            from django.utils.text import slugify
            from apps.directory.models import Category, Listing, NotificationItem, VendorAccount

            ts = int(time.time() * 1000)
            biz_name = data.get('business_name') or f"{full_name}'s Business"
            cat_name = data.get('category') or 'Services'
            vendor_ext_id = f"vendor-{ts}"

            vendor_acc = VendorAccount.objects.create(
                external_id=vendor_ext_id,
                user=user,
                user_external_id=ext_uid,
                business_name=biz_name,
                owner_name=full_name,
                email=email,
                phone=user.phone,
                city=user.city,
                category=cat_name,
                plan_name='No Plan',
                status='Pending',
                is_verified=False,
            )

            cat_obj = Category.objects.filter(name__iexact=cat_name).first() or Category.objects.first()
            initials = ''.join([w[0] for w in biz_name.split()[:2]]).upper() or 'BP'
            Listing.objects.create(
                external_id=f"lst-{ts}",
                slug=f"{slugify(biz_name)[:90]}-{uuid.uuid4().hex[:4]}",
                vendor=vendor_acc,
                vendor_external_id=vendor_ext_id,
                name=biz_name,
                tagline=f"{cat_name} in {user.city}",
                category=cat_obj,
                category_external_id=cat_obj.external_id if cat_obj else 'cat-1',
                city=user.city,
                area='City Center',
                address=f"{user.city}, India",
                phone=user.phone,
                whatsapp=user.phone,
                email=email,
                about=f"{biz_name} recently joined BizPot in {user.city} and is awaiting verification.",
                logo_text=initials,
                logo_color='#E2682B',
                logo_url=data.get('logo_url', ''),
                cover_image=data.get('banner_url', ''),
                status='pending',
                is_verified=False,
                is_premium=False,
                is_featured=False,
                amenities=['Verified Contact', 'Direct Inquiry'],
            )

            NotificationItem.objects.create(
                external_id=f"not-{ts}",
                title=f"New vendor pending verification: {biz_name}",
                message=f"{biz_name} ({cat_name}, {user.city}) registered and needs Super Admin verification.",
                time_label='Just now',
                read=False,
                type='system',
                audience='admin',
            )

        otp = issue_otp(email, 'verify_email', user=user)
        tokens = create_tokens_and_session(user, request)
        log_audit(full_name, user.role, 'Registered new account', email, 'info', get_client_ip(request))

        return Response(
            {
                'success': True,
                'message': 'Registration successful.',
                'tokens': tokens,
                'user': UserSerializer(user, context={'request': request}).data,
                'dev_otp': otp.code,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = LoginSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data
        result, err = authenticate_user(
            d['identifier'],
            d['password'],
            request,
            remember_me=d.get('remember_me', True),
            device_name=d.get('device_name', 'Web Browser'),
        )
        if err:
            return Response({'success': False, 'message': err}, status=status.HTTP_401_UNAUTHORIZED)

        return Response({
            'success': True,
            'message': 'Signed in successfully.',
            'tokens': result['tokens'],
            'user': UserSerializer(result['user'], context={'request': request}).data,
        })


class DemoSwitchRoleView(APIView):
    """Allows switching demo role cleanly against real database accounts."""
    permission_classes = [AllowAny]

    def post(self, request):
        role = request.data.get('role', 'user')
        role_email_map = {
            'user': 'aarav.k@gmail.com',
            'vendor_free': 'vendor.free@bizpot.in',
            'vendor_gold': 'rohan@sabarmatiheritage.in',
            'vendor_platinum': 'vendor.platinum@bizpot.in',
            'admin': 'admin@bizpot.in',
        }
        if role == 'guest':
            return Response({'success': True, 'user': None, 'tokens': None, 'role': 'guest'})

        email = role_email_map.get(role)
        user = User.objects.filter(email=email, is_deleted=False).first() if email else None
        if not user:
            user = User.objects.filter(role=role, is_deleted=False).first()
        if not user:
            return Response({'success': False, 'message': f'Demo account for {role} not seeded yet.'}, status=404)

        tokens = create_tokens_and_session(user, request, remember_me=True, device_name='Demo Role Switcher')
        return Response({
            'success': True,
            'role': role,
            'tokens': tokens,
            'user': UserSerializer(user, context={'request': request}).data,
        })


class LogoutView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                jti = str(token.get('jti', ''))
                UserSession.objects.filter(refresh_jti=jti).update(is_active=False)
                token.blacklist()
            except Exception:
                pass
        return Response({'success': True, 'message': 'Logged out.'})


class LogoutAllDevicesView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        UserSession.objects.filter(user=request.user, is_active=True).update(is_active=False)
        log_audit(request.user.name, request.user.role, 'Logged out all devices', request.user.email, 'warning', get_client_ip(request))
        return Response({'success': True, 'message': 'All active sessions revoked.'})


class MeView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get(self, request):
        return Response({'success': True, 'user': UserSerializer(request.user, context={'request': request}).data})

    def patch(self, request):
        user = request.user
        allowed = ['first_name', 'last_name', 'name', 'phone', 'city', 'bio', 'email_alerts', 'whatsapp_alerts', 'weekly_digest', 'two_factor_enabled', 'avatar']
        for field in allowed:
            if field in request.data:
                setattr(user, field, request.data[field])
        if 'first_name' in request.data or 'last_name' in request.data:
            user.name = f"{user.first_name} {user.last_name}".strip()
        user.save()
        log_audit(user.name, user.role, 'Updated profile settings', user.email, 'info', get_client_ip(request))
        return Response({'success': True, 'user': UserSerializer(user, context={'request': request}).data})


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        ser = ChangePasswordSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        if not request.user.check_password(ser.validated_data['current_password']):
            return Response({'success': False, 'message': 'Current password is incorrect.'}, status=400)
        request.user.set_password(ser.validated_data['new_password'])
        request.user.save(update_fields=['password'])
        log_audit(request.user.name, request.user.role, 'Changed password', request.user.email, 'warning', get_client_ip(request))
        return Response({'success': True, 'message': 'Password updated successfully.'})


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = ForgotPasswordSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        email = ser.validated_data['email'].lower()
        user = User.objects.filter(email__iexact=email, is_deleted=False).first()
        otp = issue_otp(email, 'reset_password', user=user)
        return Response({
            'success': True,
            'message': 'If that email is registered, a 6-digit verification code has been sent.',
            'dev_otp': otp.code,
        })


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = ResetPasswordSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data
        otp = OtpVerification.objects.filter(
            email__iexact=d['email'],
            code=d['otp'],
            purpose='reset_password',
            is_used=False,
            expires_at__gte=timezone.now(),
        ).first()
        if not otp:
            return Response({'success': False, 'message': 'Invalid or expired OTP.'}, status=400)
        user = User.objects.filter(email__iexact=d['email'], is_deleted=False).first()
        if not user:
            return Response({'success': False, 'message': 'Account not found.'}, status=404)
        user.set_password(d['new_password'])
        user.failed_login_attempts = 0
        user.locked_until = None
        user.save()
        otp.is_used = True
        otp.save(update_fields=['is_used'])
        return Response({'success': True, 'message': 'Password reset successfully.'})


class VerifyOtpView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        ser = VerifyOtpSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        d = ser.validated_data
        otp = OtpVerification.objects.filter(
            email__iexact=d['email'],
            code=d['otp'],
            purpose=d['purpose'],
            is_used=False,
            expires_at__gte=timezone.now(),
        ).first()
        if not otp:
            return Response({'success': False, 'message': 'Invalid or expired OTP.'}, status=400)
        otp.is_used = True
        otp.save(update_fields=['is_used'])
        if d['purpose'] == 'verify_email' and otp.user:
            otp.user.email_verified = True
            otp.user.save(update_fields=['email_verified'])
        return Response({'success': True, 'message': 'Verification successful.'})


class UserSessionViewSet(viewsets.ModelViewSet):
    serializer_class = UserSessionSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return UserSession.objects.filter(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        session = self.get_object()
        session.is_active = False
        session.save(update_fields=['is_active'])
        return Response({'success': True, 'message': 'Session revoked.'})


class LoginHistoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = LoginHistorySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role == 'admin':
            return LoginHistory.objects.all()
        return LoginHistory.objects.filter(user=self.request.user)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.filter(is_deleted=False)
    serializer_class = UserSerializer
    filterset_fields = ['role', 'status', 'city']
    search_fields = ['name', 'email', 'phone', 'city']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [AllowAny()]

    @action(detail=True, methods=['post'])
    def toggle_status(self, request, pk=None):
        user = self.get_object()
        user.status = 'Suspended' if user.status == 'Active' else 'Active'
        user.save(update_fields=['status'])
        return Response({'success': True, 'data': UserSerializer(user, context={'request': request}).data})

    @action(detail=True, methods=['post'])
    def unlock(self, request, pk=None):
        user = self.get_object()
        user.failed_login_attempts = 0
        user.locked_until = None
        user.save(update_fields=['failed_login_attempts', 'locked_until'])
        return Response({'success': True, 'message': 'Account unlocked.'})

    @action(detail=False, methods=['post'])
    def bulk_delete(self, request):
        ids = request.data.get('ids', [])
        User.objects.filter(id__in=ids).update(is_deleted=True, deleted_at=timezone.now())
        return Response({'success': True, 'deleted_count': len(ids)})


class RbacRoleViewSet(viewsets.ModelViewSet):
    queryset = RbacRole.objects.all()
    serializer_class = RbacRoleSerializer
    permission_classes = [IsAdminRole]


class RbacPermissionViewSet(viewsets.ModelViewSet):
    queryset = RbacPermission.objects.all()
    serializer_class = RbacPermissionSerializer
    permission_classes = [IsAdminRole]


def _get_site_gate_config():
    import os
    from pathlib import Path
    from dotenv import dotenv_values
    from django.conf import settings

    env_path = Path(settings.BASE_DIR) / '.env'
    file_vals = dotenv_values(env_path) if env_path.exists() else {}

    raw_enabled = file_vals.get('SITE_PASSCODE_ENABLED', os.getenv('SITE_PASSCODE_ENABLED', str(getattr(settings, 'SITE_PASSCODE_ENABLED', True))))
    enabled = str(raw_enabled).strip().lower() in ('true', '1', 'yes')
    passcode = str(file_vals.get('SITE_PASSCODE', os.getenv('SITE_PASSCODE', getattr(settings, 'SITE_PASSCODE', '')))).strip()
    if not passcode:
        enabled = False
    return enabled, passcode


def _build_site_gate_token(passcode: str) -> str:
    import hashlib
    import hmac
    from django.conf import settings

    return hmac.new(
        settings.SECRET_KEY.encode('utf-8'),
        f'bizpot-site-gate:{passcode}'.encode('utf-8'),
        hashlib.sha256,
    ).hexdigest()


class SiteGateStatusView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        import hmac

        enabled, passcode = _get_site_gate_config()
        if not enabled:
            return Response({'enabled': False, 'unlocked': True})

        expected = _build_site_gate_token(passcode)
        provided = (request.headers.get('X-Site-Gate-Token') or '').strip()
        unlocked = bool(provided) and hmac.compare_digest(provided, expected)
        return Response({'enabled': True, 'unlocked': unlocked})


class SiteGateVerifyView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        import hmac

        enabled, passcode = _get_site_gate_config()
        if not enabled:
            return Response({'enabled': False, 'unlocked': True, 'token': ''})

        candidate = str(request.data.get('passcode') or '').strip()
        if not candidate or not hmac.compare_digest(candidate, passcode):
            return Response(
                {'enabled': True, 'unlocked': False, 'message': 'Incorrect passcode. Please try again.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        return Response({'enabled': True, 'unlocked': True, 'token': _build_site_gate_token(passcode)})

