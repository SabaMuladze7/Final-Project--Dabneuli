// An error that already knows which HTTP status and message the client should get.
// Controllers throw it; middleware/errorHandler.js turns it into a JSON response.
export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }

  static badRequest(msg, details) { return new ApiError(400, msg, details); }
  static unauthorized(msg = 'გთხოვ, შედი ანგარიშზე.') { return new ApiError(401, msg); }
  static forbidden(msg = 'ამის უფლება არ გაქვს.') { return new ApiError(403, msg); }
  static notFound(msg = 'ვერ მოიძებნა.') { return new ApiError(404, msg); }
  static conflict(msg) { return new ApiError(409, msg); }
}
