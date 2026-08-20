import { Router } from "express";
import multer from "multer";
import { extractTextFromPdf } from "../services/parsing/pdfParser";
import { extractTextFromDocx } from "../services/parsing/docxParser";
import { cleanExtractedText } from "../services/parsing/textCleaner";
import { requireAuth, AuthedRequest } from "../middleware/auth";
import { ApiError } from "../middleware/errorHandler";

export const cvRouter = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB
  fileFilter: (_req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new ApiError(400, "Only PDF and DOCX files are supported."));
  },
});

/**
 * Server-side parsing fallback (the extension primarily parses client-side with PDF.js /
 * Mammoth.js for instant feedback, but some environments — e.g. the extension's popup CSP,
 * or very large files — route through here instead).
 */
cvRouter.post("/parse", requireAuth, upload.single("file"), async (req: AuthedRequest, res, next) => {
  try {
    if (!req.file) throw new ApiError(400, "No file uploaded. Field name must be 'file'.");

    const text =
      req.file.mimetype === "application/pdf"
        ? await extractTextFromPdf(req.file.buffer)
        : await extractTextFromDocx(req.file.buffer);

    res.json({ text: cleanExtractedText(text) });
  } catch (err) {
    next(err);
  }
});
