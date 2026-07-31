import multer from "multer";

const ALLOWED_IMAGE_TYPES = new Set(["image/png", "image/jpeg"]);

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { files: 1, fileSize: 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      return callback(new multer.MulterError("LIMIT_UNEXPECTED_FILE", "image"));
    }
    callback(null, true);
  },
});
