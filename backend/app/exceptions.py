class AppError(Exception):
    """Base domain exception mapped to a uniform HTTP error response."""

    status_code: int = 500
    default_code: str = "INTERNAL_ERROR"

    def __init__(self, detail: str, code: str | None = None) -> None:
        super().__init__(detail)
        self.detail = detail
        self.code = code or self.default_code


class UnauthorizedError(AppError):
    status_code = 401
    default_code = "NOT_AUTHENTICATED"


class ForbiddenError(AppError):
    status_code = 403
    default_code = "FORBIDDEN"


class NotFoundError(AppError):
    status_code = 404
    default_code = "NOT_FOUND"


class ConflictError(AppError):
    status_code = 409
    default_code = "CONFLICT"


class DomainValidationError(AppError):
    status_code = 422
    default_code = "VALIDATION_ERROR"
