import { Router } from "express";
import { UTApi, UTFile } from "uploadthing/server";
import { env } from "../config.js";
import { authenticate } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";
import { canWrite } from "../utils/permissions.js";

const utapi = new UTApi({ token: env.UPLOADTHING_TOKEN });

export const uploadRouter = Router();
uploadRouter.post("/", authenticate, upload.single("image"), async (req, res) => {
  if (!canWrite(req.user!.role)) return res.status(403).json({ message: "Not permitted" });
  if (!req.file) return res.status(400).json({ message: "A PNG, JPG, or JPEG image is required" });
  if (req.file.size >= 1024 * 1024) return res.status(413).json({ message: "Image must be smaller than 1 MB" });

  const file = new UTFile([Uint8Array.from(req.file.buffer)], req.file.originalname, {
    type: req.file.mimetype,
    customId: `blog-cover-${req.user!.id}-${crypto.randomUUID()}`,
  });
  const result = await utapi.uploadFiles(file, { acl: "public-read" });

  if (result.error) {
    console.error("UploadThing upload failed", result.error);
    return res.status(502).json({ message: "Image upload failed. Please try again." });
  }

  res.status(201).json({ url: result.data.ufsUrl, key: result.data.key });
});
