import type { ErrorRequestHandler, RequestHandler } from "express";
import multer from "multer";
import { ZodError } from "zod";

export const notFound: RequestHandler = (_req, res) => res.status(404).json({ message: "Route not found" });
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  void _next;
  console.error(error);
  if (error instanceof ZodError) return res.status(400).json({ message: "Validation failed", issues: error.issues });
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") return res.status(413).json({ message: "Image must be smaller than 1 MB" });
    return res.status(400).json({ message: "Only PNG, JPG, and JPEG images are accepted" });
  }
  res.status(500).json({ message: "Internal server error" });
};
