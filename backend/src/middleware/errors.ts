import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";

export const notFound: RequestHandler = (_req, res) => res.status(404).json({ message: "Route not found" });
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  if (error instanceof ZodError) return res.status(400).json({ message: "Validation failed", issues: error.issues });
  res.status(500).json({ message: "Internal server error" });
};
