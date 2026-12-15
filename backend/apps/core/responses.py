from rest_framework.response import Response
from rest_framework import status as http_status


def api_response(data=None, message='OK', success=True, status=http_status.HTTP_200_OK, meta=None):
    payload = {
        'success': success,
        'message': message,
        'data': data,
    }
    if meta is not None:
        payload['meta'] = meta
    return Response(payload, status=status)

