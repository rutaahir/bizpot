from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication


class SessionCheckedJWTAuthentication(JWTAuthentication):
    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        if user.is_deleted or not user.is_active or user.status == 'Suspended':
            raise AuthenticationFailed('Account is suspended or inactive.')
        if user.is_locked:
            raise AuthenticationFailed('Account is temporarily locked due to failed login attempts.')
        return user

