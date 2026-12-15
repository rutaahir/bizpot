import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone
from apps.core.models import BaseModel


class RbacPermission(BaseModel):
    code = models.CharField(max_length=100, unique=True, db_index=True)
    name = models.CharField(max_length=150)
    module = models.CharField(max_length=80, default='general', db_index=True)
    description = models.TextField(blank=True, default='')

    class Meta:
        ordering = ['module', 'code']

    def __str__(self):
        return f"{self.code} ({self.name})"


class RbacRole(BaseModel):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=110, unique=True)
    description = models.TextField(blank=True, default='')
    permissions = models.ManyToManyField(RbacPermission, blank=True, related_name='roles')
    is_system = models.BooleanField(default=False)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email is required')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')
        extra_fields.setdefault('status', 'Active')
        extra_fields.setdefault('email_verified', True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    ROLE_CHOICES = [
        ('user', 'User'),
        ('vendor_free', 'Vendor (Free)'),
        ('vendor_gold', 'Vendor (Gold)'),
        ('vendor_platinum', 'Vendor (Platinum)'),
        ('admin', 'Super Admin'),
    ]
    STATUS_CHOICES = [
        ('Active', 'Active'),
        ('Suspended', 'Suspended'),
        ('Pending', 'Pending'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    external_id = models.CharField(max_length=64, blank=True, default='', db_index=True)
    email = models.EmailField(unique=True, db_index=True)
    first_name = models.CharField(max_length=100, blank=True, default='')
    last_name = models.CharField(max_length=100, blank=True, default='')
    name = models.CharField(max_length=200, blank=True, default='')
    phone = models.CharField(max_length=30, blank=True, default='')
    role = models.CharField(max_length=30, choices=ROLE_CHOICES, default='user', db_index=True)
    rbac_role = models.ForeignKey(RbacRole, null=True, blank=True, on_delete=models.SET_NULL, related_name='users')
    city = models.CharField(max_length=120, default='Ahmedabad', db_index=True)
    bio = models.TextField(blank=True, default='')
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    avatar_initials = models.CharField(max_length=10, blank=True, default='BP')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Active', db_index=True)
    plan_name = models.CharField(max_length=100, blank=True, default='')
    joined_date = models.DateField(auto_now_add=True)

    # Notification & security settings
    email_verified = models.BooleanField(default=False)
    email_alerts = models.BooleanField(default=True)
    whatsapp_alerts = models.BooleanField(default=True)
    weekly_digest = models.BooleanField(default=False)
    two_factor_enabled = models.BooleanField(default=False)

    # Brute-force & account lock
    failed_login_attempts = models.IntegerField(default=0)
    locked_until = models.DateTimeField(null=True, blank=True)

    # Django standard flags & soft delete
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_deleted = models.BooleanField(default=False, db_index=True)
    deleted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.name and (self.first_name or self.last_name):
            self.name = f"{self.first_name} {self.last_name}".strip()
        elif self.name and not self.first_name:
            parts = self.name.split(' ', 1)
            self.first_name = parts[0]
            self.last_name = parts[1] if len(parts) > 1 else ''
        if not self.avatar_initials:
            fn = (self.first_name or self.name or self.email or 'B')[:1].upper()
            ln = (self.last_name or '')[:1].upper()
            self.avatar_initials = f"{fn}{ln}" or 'BP'
        super().save(*args, **kwargs)

    @property
    def is_locked(self):
        return bool(self.locked_until and self.locked_until > timezone.now())

    def has_rbac_permission(self, code: str) -> bool:
        if self.is_superuser or self.role == 'admin':
            return True
        if not self.rbac_role:
            return False
        return self.rbac_role.permissions.filter(code=code).exists()

    def get_capabilities(self):
        is_vendor = self.role in ('vendor_free', 'vendor_gold', 'vendor_platinum')
        is_admin = self.role == 'admin' or self.is_superuser
        prefetched_vendors = list(self.vendor_accounts.all())
        vendor = prefetched_vendors[0] if prefetched_vendors else None
        plan = vendor.plan if vendor else None
        vendor_has_plan = bool(plan) or self.role in ('vendor_gold', 'vendor_platinum')
        features = plan.features if plan and isinstance(plan.features, dict) else {}

        return {
            'isAuthenticated': True,
            'canViewAllReviews': True,
            'canViewContactDetails': True,
            'canSendInquiry': True,
            'canApplyForJob': True,
            'canWriteReview': True,
            'canSyncBookmarks': True,
            'canDownloadBrochure': bool(features.get('brochureDownload', self.role != 'vendor_free')),
            'isVendor': is_vendor,
            'vendorHasActivePlan': vendor_has_plan,
            'vendorCanSeeLeadDetails': bool(features.get('inquiryDetails', vendor_has_plan)) or is_admin,
            'vendorCanContactCustomer': bool(features.get('customerContact', vendor_has_plan)) or is_admin,
            'vendorCanDownloadResume': bool(features.get('jobApplicationDetails', vendor_has_plan)) or is_admin,
            'vendorCanReplyReviews': bool(features.get('reviewManagement', vendor_has_plan)) or is_admin,
            'isAdmin': is_admin,
            'activePlanId': (
                plan.external_id if plan
                else ('plan-gold' if self.role == 'vendor_gold' else ('plan-platinum' if self.role == 'vendor_platinum' else None))
            ),
        }

    def __str__(self):
        return f"{self.name or self.email} ({self.role})"


class UserSession(BaseModel):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sessions')
    refresh_jti = models.CharField(max_length=255, db_index=True)
    device_name = models.CharField(max_length=150, default='Web Browser')
    user_agent = models.TextField(blank=True, default='')
    ip_address = models.GenericIPAddressField(null=True, blank=True, default='127.0.0.1')
    remember_me = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True, db_index=True)
    last_active_at = models.DateTimeField(auto_now=True)
    expires_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-last_active_at']


class LoginHistory(BaseModel):
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='login_history')
    email_attempted = models.EmailField(db_index=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True, default='127.0.0.1')
    user_agent = models.TextField(blank=True, default='')
    device_name = models.CharField(max_length=150, default='Web Browser')
    success = models.BooleanField(default=True, db_index=True)
    failure_reason = models.CharField(max_length=255, blank=True, default='')

    class Meta:
        ordering = ['-created_at']


class OtpVerification(BaseModel):
    PURPOSE_CHOICES = [
        ('verify_email', 'Verify Email'),
        ('reset_password', 'Reset Password'),
        ('login_otp', 'Login OTP'),
    ]
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.CASCADE, related_name='otps')
    email = models.EmailField(db_index=True)
    code = models.CharField(max_length=12)
    purpose = models.CharField(max_length=30, choices=PURPOSE_CHOICES, default='verify_email')
    expires_at = models.DateTimeField()
    is_used = models.BooleanField(default=False)

    class Meta:
        ordering = ['-created_at']
