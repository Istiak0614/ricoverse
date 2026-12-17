// server/src/utils/AppError.ts
// Throw this anywhere in a service or controller:
//   throw new AppError(404, 'Product not found');
//   throw new AppError(409, 'Your bag changed', 'CART_CHANGED'); // optional code for the client
// The global error handler turns it into a clean JSON response.
export class AppError extends Error {
  public readonly statusCode: number;
  /** Machine-readable reason the client can react to, e.g. "CART_CHANGED" */
  public readonly code?: string;

  constructor(statusCode: number, message: string, code?: string) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.name = 'AppError';
    Error.captureStackTrace(this, this.constructor);
  }
}
