import { NextResponse } from "next/server";

export interface ErrorResponse {
  status: number;
  message: string;
  code?: string;
}

export function withErrorHandling(
  handler: (request: Request) => Promise<NextResponse>
) {
  return async function (request: Request) {
    try {
      return await handler(request);
    } catch (error: unknown) {
      const { status, message } = handleAPIError(error);
      return NextResponse.json({ error: message }, { status });
    }
  };
}

export function handleAPIError(error: unknown): ErrorResponse {
  if (error instanceof Error) {
    const message = error.message;

    if (message.includes('fetch') || message.includes('network')) {
      return { status: 503, message: 'Service temporarily unavailable' };
    }

    if (message.includes('timeout')) {
      return { status: 504, message: 'Request timed out' };
    }

    if (message.includes('unauthorized') || message.includes('auth')) {
      return { status: 401, message: 'Unauthorized' };
    }

    if (message.includes('forbidden') || message.includes('permission')) {
      return { status: 403, message: 'Forbidden' };
    }

    if (message.includes('not found')) {
      return { status: 404, message: 'Resource not found' };
    }

    return { status: 500, message: 'Internal server error' };
  }

  return { status: 500, message: 'Unknown error occurred' };
}

export function logError(error: unknown, context?: string): void {
  const timestamp = new Date().toISOString();
  const errorMessage = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  if (context) {
    console.error(`[${timestamp}] [${context}] ${errorMessage}`, stack);
  } else {
    console.error(`[${timestamp}] ${errorMessage}`, stack);
  }
}