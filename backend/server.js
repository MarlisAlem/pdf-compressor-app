// server.js
import express from "express";
import cors from "cors";
import multer from "multer";
import fs from "fs";
import path from "path";
import { exec } from "child_process";
import archiver from "archiver";
import sharp from "sharp";
import Stripe from "stripe";

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Directories
const uploadDir = "uploads";
const outputDir = "outputs";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir);

// Validation
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 5;
const ALLOWED_TYPES = ["pdf", "jpg", "jpeg", "png"];

// Multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = file.originalname.split(".").pop().toLowerCase();
    if (!ALLOWED_TYPES.includes(ext)) return cb(new Error("Invalid file type"));
    cb(null, true);
  },
});

// Compress route
app.post("/compress", upload.array("files", MAX_FILES), async (req, res) => {
  try {
    const isPro = req.body.isPro === "true";
    const files = req.files;

    if (!files || files.length === 0) return res.status(400).json({ error: "No files uploaded" });

    const zipName = `compressed-${Date.now()}.zip`;
    const zipPath = path.join(outputDir, zipName);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver("zip");
    archive.pipe(output);

    let results = [];

    for (let file of files) {
      const ext = file.originalname.split(".").pop().toLowerCase();
      const outputPath = path.join(outputDir, `compressed-${file.filename}.${ext === "pdf" ? "pdf" : "jpg"}`);

      if (ext === "pdf") {
        // Ghostscript command (Linux friendly)
        const quality = isPro ? "/ebook" : "/screen";
        await new Promise((resolve, reject) => {
          exec(
            `gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=${quality} -dNOPAUSE -dQUIET -dBATCH -sOutputFile="${outputPath}" "${file.path}"`,
            (err) => (err ? reject(err) : resolve())
          );
        });
      } else {
        await sharp(file.path)
          .jpeg({ quality: isPro ? 80 : 50 })
          .toFile(outputPath);
      }

      const originalSize = file.size;
      const compressedSize = fs.statSync(outputPath).size;

      results.push({
        name: file.originalname,
        original: originalSize,
        compressed: compressedSize,
        saved: originalSize - compressedSize,
      });

      archive.file(outputPath, { name: file.originalname });

      fs.unlinkSync(file.path); // cleanup upload
    }

    await archive.finalize();

    output.on("close", () => {
      res.json({
        files: results,
        zipUrl: `${process.env.BACKEND_URL}/download/${zipName}`,
      });
    });
  } catch (err) {
    console.error(err);
    if (err.code === "LIMIT_FILE_SIZE") return res.status(400).json({ error: "File too large (max 10MB)" });
    res.status(500).json({ error: "Compression failed" });
  }
});

// Download route
app.get("/download/:zipName", (req, res) => {
  const filePath = path.join(outputDir, req.params.zipName);

  if (fs.existsSync(filePath)) {
    res.download(filePath, () => fs.existsSync(filePath) && fs.unlinkSync(filePath));
  } else {
    res.status(404).send("File not found");
  }
});

// Stripe checkout
app.post("/create-checkout-session", async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: { name: "SqueezeIt Pro" },
            unit_amount: 499,
          },
          quantity: 1,
        },
      ],
      success_url: `${process.env.FRONTEND_URL}/?success=true`,
      cancel_url: `${process.env.FRONTEND_URL}/?canceled=true`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error(err);
    res.status(500).send("Stripe error");
  }
});

// Health check
app.get("/", (req, res) => res.send("SqueezeIt API running 🚀"));

app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));