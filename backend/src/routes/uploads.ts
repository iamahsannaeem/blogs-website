import { Router } from "express";
import { authenticate } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { canWrite } from "../utils/permissions.js";

export const uploadRouter = Router();
uploadRouter.post("/", authenticate, upload.single("image"), (req, res) => {
  if (!canWrite(req.user!.role)) return res.status(403).json({ message: "Not permitted" });
  if (!req.file) return res.status(400).json({ message: "A valid image is required" });
  res.status(201).json({ url: `/uploads/${req.file.filename}` });
});
