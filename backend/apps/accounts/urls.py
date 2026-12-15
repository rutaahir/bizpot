from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from apps.accounts.views import (
    ChangePasswordView,
    DemoSwitchRoleView,
    ForgotPasswordView,
    LoginHistoryViewSet,
    LoginView,
    LogoutAllDevicesView,
    LogoutView,
    MeView,
    RbacPermissionViewSet,
    RbacRoleViewSet,
    RegisterView,
    ResetPasswordView,
    SiteGateStatusView,
    SiteGateVerifyView,
    UserSessionViewSet,
    UserViewSet,
    VerifyOtpView,
)

router = DefaultRouter()
router.register(r'users', UserViewSet, basename='users')
router.register(r'roles', RbacRoleViewSet, basename='roles')
router.register(r'permissions', RbacPermissionViewSet, basename='permissions')
router.register(r'sessions', UserSessionViewSet, basename='sessions')
router.register(r'login-history', LoginHistoryViewSet, basename='login-history')

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', LoginView.as_view(), name='auth-login'),
    path('auth/demo-switch/', DemoSwitchRoleView.as_view(), name='auth-demo-switch'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('auth/logout/', LogoutView.as_view(), name='auth-logout'),
    path('auth/logout-all/', LogoutAllDevicesView.as_view(), name='auth-logout-all'),
    path('auth/me/', MeView.as_view(), name='auth-me'),
    path('auth/change-password/', ChangePasswordView.as_view(), name='auth-change-password'),
    path('auth/forgot-password/', ForgotPasswordView.as_view(), name='auth-forgot-password'),
    path('auth/reset-password/', ResetPasswordView.as_view(), name='auth-reset-password'),
    path('auth/verify-otp/', VerifyOtpView.as_view(), name='auth-verify-otp'),
    path('site-gate/status/', SiteGateStatusView.as_view(), name='site-gate-status'),
    path('site-gate/verify/', SiteGateVerifyView.as_view(), name='site-gate-verify'),
    path('', include(router.urls)),
]

