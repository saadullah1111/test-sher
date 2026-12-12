export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export function getApiErrorMessage(status: number): string {
  if (status === 0) {
    return 'The server could not be reached. Check that the mock API is running on port 3000.';
  }

  if (status === 404) {
    return 'The requested data was not found.';
  }

  if (status >= 500) {
    return 'The server had a problem. Please try again.';
  }

  return `The request failed (status ${status}).`;
}

export function getErrorDetail(error: unknown): string {
  return error instanceof Error ? error.message : 'An unexpected error occurred.';
}
