import path from "node:path";
import multer from "multer";

const storage = multer.diskStorage({
  destination: path.resolve("uploads"),
  filename: (_req, file, callback) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9.-]/g, "-");
    callback(null, `${Date.now()}-${crypto.randomUUID()}-${safe}`);
  }
});
export const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => callback(null, ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.mimetype))
});
