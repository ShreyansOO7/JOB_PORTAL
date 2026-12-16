import fs from "fs";
import path from "path";
import crypto from "crypto";
import getDataUri from "./datauri.js";
import cloudinary from "./cloud.js";

const UPLOADS_DIR = path.resolve("uploads");

const saveLocallyFallback = (file, folder) => {
  const targetDir = path.join(UPLOADS_DIR, folder);
  fs.mkdirSync(targetDir, { recursive: true });
  const ext = path.extname(file.originalname || "").toLowerCase() || ".bin";
  const safeBase = path
    .basename(file.originalname || "file", ext)
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 40);
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}-${safeBase}${ext}`;
  const fullPath = path.join(targetDir, filename);
  fs.writeFileSync(fullPath, file.buffer);
  const port = process.env.PORT || 5011;
  return `http://localhost:${port}/uploads/${folder}/${filename}`;
};

/**
 * Upload a Multer memory file to Cloudinary (resource_type: "auto").
 * If Cloudinary is unconfigured or rejects credentials, falls back to local /uploads/
 * storage and returns a warning so the app remains operational without crashing.
 */
export const uploadMedia = async (file, folder = "job-hunt") => {
  if (!file) return { url: "", warning: null };

  const hasCloudinaryConfig =
    Boolean(process.env.CLOUD_NAME) &&
    Boolean(process.env.CLOUD_API) &&
    Boolean(process.env.API_SECRET);

  if (hasCloudinaryConfig) {
    try {
      const fileUri = getDataUri(file);
      const cloudResponse = await cloudinary.uploader.upload(fileUri.content, {
        folder,
        resource_type: "auto",
      });
      if (cloudResponse?.secure_url) {
        return { url: cloudResponse.secure_url, warning: null };
      }
    } catch (err) {
      const reason = err?.message || err?.error?.message || "Cloudinary upload failed";
      console.warn(`Cloudinary unavailable (${reason}); storing upload locally in /uploads/${folder}.`);
      const localUrl = saveLocallyFallback(file, folder);
      return {
        url: localUrl,
        warning: `Cloudinary service unavailable (${reason}); file stored locally.`,
      };
    }
  }

  const localUrl = saveLocallyFallback(file, folder);
  return {
    url: localUrl,
    warning: "Cloudinary credentials missing; file stored locally.",
  };
};
