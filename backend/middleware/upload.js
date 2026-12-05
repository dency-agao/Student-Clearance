import multer from "multer";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import env from "../config/environment.js";
import ApiError from "../utils/ApiError.js";

const ALLOWED_MIME_TYPES = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
};

const MAX_SIZE_BYTES = (env.upload.maxSizeMb || 5) * 1024 * 1024;

/**
 * Returns a multer diskStorage engine that places files in a
 * sub-directory of the uploads folder named after the entity type.
 */
const buildStorage = (subDir) => {
  const dest = path.join(process.cwd(), env.upload.dir, subDir);

  // Create directory if it does not exist
  fs.mkdirSync(dest, { recursive: true });

  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, dest),
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const storedName = `${uuidv4()}${ext}`;
      cb(null, storedName);
    },
  });
};

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(
      new ApiError(
        415,
        "Unsupported file type. Only PDF, JPG, and PNG files are allowed."
      ),
      false
    );
  }
};

/**
 * Multer instance for clearance documents.
 * Field name: "document"
 */
export const uploadDocument = multer({
  storage: buildStorage("documents"),
  limits: { fileSize: MAX_SIZE_BYTES },
  fileFilter,
}).single("document");

/**
 * Multer instance for profile photos.
 * Field name: "profilePhoto"
 */
export const uploadProfilePhoto = multer({
  storage: buildStorage("profiles"),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB max for photos
  fileFilter,
}).single("profilePhoto");

/**
 * Multer instance for multiple documents (up to 5).
 * Field name: "documents"
 */
export const uploadMultipleDocuments = multer({
  storage: buildStorage("documents"),
  limits: { fileSize: MAX_SIZE_BYTES },
  fileFilter,
}).array("documents", 5);

/**
 * Express middleware wrapper that handles multer errors properly.
 * Usage: router.post("/upload", handleUpload(uploadDocument), controller)
 */
export const handleUpload = (multerMiddleware) => (req, res, next) => {
  multerMiddleware(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return next(
          new ApiError(413, `File too large. Maximum size is ${env.upload.maxSizeMb}MB.`)
        );
      }
      return next(new ApiError(400, `Upload error: ${err.message}`));
    }

    // ApiError thrown from fileFilter
    next(err);
  });
};
