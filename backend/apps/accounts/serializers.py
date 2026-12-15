from rest_framework import serializers
from apps.accounts.models import LoginHistory, RbacPermission, RbacRole, User, UserSession


class RbacPermissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = RbacPermission
        fields = ['id', 'code', 'name', 'module', 'description', 'created_at']


class RbacRoleSerializer(serializers.ModelSerializer):
    permissions_detail = RbacPermissionSerializer(source='permissions', many=True, read_only=True)

    class Meta:
        model = RbacRole
        fields = ['id', 'name', 'slug', 'description', 'permissions', 'permissions_detail', 'is_system', 'created_at']


class UserSerializer(serializers.ModelSerializer):
    avatar_url = serializers.SerializerMethodField()
    ui_role = serializers.SerializerMethodField()
    avatarInitials = serializers.CharField(source='avatar_initials', read_only=True)
    planName = serializers.CharField(source='plan_name', read_only=True)
    joinedDate = serializers.DateField(source='joined_date', read_only=True)
    capabilities = serializers.SerializerMethodField()
    vendorId = serializers.SerializerMethodField()
    vendorIsVerified = serializers.SerializerMethodField()
    vendorStatus = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'external_id', 'email', 'first_name', 'last_name', 'name',
            'phone', 'role', 'ui_role', 'city', 'bio', 'avatar', 'avatar_url',
            'avatar_initials', 'avatarInitials', 'status', 'plan_name', 'planName',
            'joined_date', 'joinedDate', 'email_verified', 'email_alerts',
            'whatsapp_alerts', 'weekly_digest', 'two_factor_enabled', 'is_locked',
            'capabilities', 'vendorId', 'vendorIsVerified', 'vendorStatus', 'created_at',
        ]
        read_only_fields = ['id', 'is_locked', 'capabilities', 'created_at']

    def _get_vendor(self, obj):
        if hasattr(obj, '_cached_vendor'):
            return obj._cached_vendor
        from apps.directory.models import VendorAccount
        prefetched = list(obj.vendor_accounts.all())
        v = prefetched[0] if prefetched else None
        if not v and obj.email:
            vendor_by_email = self.context.get('vendor_by_email')
            if vendor_by_email is not None:
                v = vendor_by_email.get(obj.email.lower())
            else:
                v = VendorAccount.objects.filter(email__iexact=obj.email).first()
        obj._cached_vendor = v
        return v

    def get_avatar_url(self, obj):
        request = self.context.get('request')
        if obj.avatar and hasattr(obj.avatar, 'url'):
            return request.build_absolute_uri(obj.avatar.url) if request else obj.avatar.url
        return ''

    def get_ui_role(self, obj):
        return 'Vendor' if obj.role.startswith('vendor') else ('Admin' if obj.role == 'admin' else 'User')

    def get_capabilities(self, obj):
        return obj.get_capabilities()

    def get_vendorId(self, obj):
        v = self._get_vendor(obj)
        return v.external_id if v else ''

    def get_vendorIsVerified(self, obj):
        v = self._get_vendor(obj)
        return bool(v.is_verified) if v else True

    def get_vendorStatus(self, obj):
        v = self._get_vendor(obj)
        return v.status if v else obj.status


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(min_length=6, write_only=True)
    first_name = serializers.CharField(max_length=100, required=False, default='')
    last_name = serializers.CharField(max_length=100, required=False, default='')
    name = serializers.CharField(max_length=200, required=False, default='')
    phone = serializers.CharField(max_length=30, required=False, default='')
    city = serializers.CharField(max_length=120, required=False, default='Ahmedabad')
    role = serializers.ChoiceField(choices=['user', 'vendor_free', 'vendor_gold', 'vendor_platinum'], default='user')
    business_name = serializers.CharField(max_length=200, required=False, default='')
    category = serializers.CharField(max_length=120, required=False, default='')
    user_id_handle = serializers.CharField(max_length=100, required=False, default='')
    logo_url = serializers.CharField(required=False, allow_blank=True, default='')
    banner_url = serializers.CharField(required=False, allow_blank=True, default='')


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField()
    password = serializers.CharField(write_only=True)
    remember_me = serializers.BooleanField(default=True)
    device_name = serializers.CharField(max_length=150, required=False, default='Web Browser')


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(min_length=6, write_only=True)


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=12)
    new_password = serializers.CharField(min_length=6, write_only=True)


class VerifyOtpSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=12)
    purpose = serializers.ChoiceField(choices=['verify_email', 'reset_password', 'login_otp'], default='verify_email')


class UserSessionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserSession
        fields = ['id', 'device_name', 'ip_address', 'remember_me', 'is_active', 'last_active_at', 'expires_at', 'created_at']


class LoginHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = LoginHistory
        fields = ['id', 'email_attempted', 'ip_address', 'device_name', 'success', 'failure_reason', 'created_at']
