class AppError(Exception):
    """A problem the user can understand, such as dates that were just taken.

    main.py turns it into a JSON response: {"error": {"code": ..., "message": ...}}
    """

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
