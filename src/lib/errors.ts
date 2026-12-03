export type ApiError = { error: { code: string; message: string } };

export class AppError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number = 400
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function toApiError(err: unknown): { body: ApiError; status: number } {
  if (err instanceof AppError) {
    return {
      body: { error: { code: err.code, message: err.message } },
      status: err.status,
    };
  }
  console.error(err);
  return {
    body: { error: { code: "INTERNAL_ERROR", message: "An unexpected error occurred." } },
    status: 500,
  };
}
