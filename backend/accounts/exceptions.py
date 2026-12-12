from rest_framework.views import exception_handler


def api_exception_handler(exc, context):
    response = exception_handler(exc, context)
    if response is None:
        return None

    detail = response.data.get('detail', response.data)
    response.data = {'error': _first_error_message(detail)}
    return response


def _first_error_message(detail):
    if isinstance(detail, dict):
        return _first_error_message(next(iter(detail.values())))
    if isinstance(detail, (list, tuple)):
        return _first_error_message(detail[0])
    return str(detail)
