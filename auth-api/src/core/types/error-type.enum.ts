/**
 * Category of an error response, sent as `type` in every error body.
 * Clients use it to decide whether the message can be shown to the user:
 * only APP_ERROR messages are written for end users.
 */
export enum ErrorType {
  /** Business rule (AppException) or duplicate value. The message is meant for the user. */
  App = 'APP_ERROR',
  /** Request body or query failed validation (class-validator, Mongoose, invalid id). */
  Validation = 'VALIDATION_ERROR',
  /** Missing, invalid or expired JWT. */
  Unauthorized = 'UNAUTHORIZED',
  NotFound = 'NOT_FOUND',
  Database = 'DATABASE_ERROR',
  /** Any other Nest HttpException (e.g. 404 for an unknown route). */
  Http = 'HTTP_ERROR',
  Internal = 'INTERNAL_ERROR',
}
