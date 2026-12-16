import multer from "multer";

const storage = multer.memoryStorage();

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_RESUME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

const fileFilter = (req, file, cb) => {
  if (file.fieldname === "resumeFile") {
    if (ALLOWED_RESUME_TYPES.has(file.mimetype)) {
      return cb(null, true);
    }
    return cb(new Error("Resume must be a PDF, DOC, or DOCX file."), false);
  }

  if (ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
    return cb(null, true);
  }
  return cb(new Error("Only JPEG, PNG, WEBP, or GIF image files are allowed."), false);
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter,
});

export const singleUpload = upload.single("file");
export const profileUpload = upload.fields([
  { name: "file", maxCount: 1 },
  { name: "resumeFile", maxCount: 1 },
]);
