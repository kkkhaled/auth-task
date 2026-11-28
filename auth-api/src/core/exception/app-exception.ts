export class AppException extends Error {
  constructor(
    message: string,
    error: { field: string; message: { arabic: string; english: string } },
    code = 400,
  ) {
    super(message);
    this.name = 'AppException';
    this.message = message;
    this.error = error;
    this.code = code;
  }
  message: string;
  code: number;
  error: { field: string; message: { arabic: string; english: string } };
}
