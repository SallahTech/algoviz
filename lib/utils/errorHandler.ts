/**
 * Centralized error handling utilities
 */

export class AppError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public userMessage?: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export function handleError(error: unknown): { message: string; code: string } {
  if (error instanceof AppError) {
    return {
      message: error.userMessage || error.message,
      code: error.code,
    };
  }

  if (error instanceof Error) {
    console.error("Unhandled error:", error);
    return {
      message: "An unexpected error occurred. Please try again.",
      code: "UNKNOWN_ERROR",
    };
  }

  return {
    message: "An unexpected error occurred. Please try again.",
    code: "UNKNOWN_ERROR",
  };
}

export function validateGridDimensions(rows: number, cols: number): void {
  if (rows < 5 || rows > 100) {
    throw new AppError(
      "Invalid grid dimensions",
      "INVALID_DIMENSIONS",
      400,
      "Grid rows must be between 5 and 100"
    );
  }
  if (cols < 5 || cols > 150) {
    throw new AppError(
      "Invalid grid dimensions",
      "INVALID_DIMENSIONS",
      400,
      "Grid columns must be between 5 and 150"
    );
  }
}

export function validateStartEndPositions(
  startPos: { row: number; col: number } | null,
  endPos: { row: number; col: number } | null,
  rows: number,
  cols: number
): void {
  if (!startPos || !endPos) {
    throw new AppError(
      "Start and end positions required",
      "MISSING_POSITIONS",
      400,
      "Please set both start and end points"
    );
  }

  if (startPos.row < 0 || startPos.row >= rows || startPos.col < 0 || startPos.col >= cols) {
    throw new AppError(
      "Invalid start position",
      "INVALID_START",
      400,
      "Start position is out of bounds"
    );
  }

  if (endPos.row < 0 || endPos.row >= rows || endPos.col < 0 || endPos.col >= cols) {
    throw new AppError(
      "Invalid end position",
      "INVALID_END",
      400,
      "End position is out of bounds"
    );
  }
}

