import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import path from "path";
import fs from "fs";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerGoogleAuthRoutes } from "../googleAuth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import multer from "multer";
import { getOrderByNumber, getDb, seedCategories, seedFilters, deleteOldSearchLogs, getAllCategories, getAllProducts } from "../db";
import { getVisibleSectionPages } from "../db/sectionPages";
import { getPublishedBlogPosts } from "../db/blogPosts";
import { sql } from "drizzle-orm";
import { generateOrderPDF, generateWhatsAppLink } from "../pdfGenerator";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => { server.close(() => resolve(true)); });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) return port;
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

// Multer config for local image storage
// Use persistent directory outside project folder so images survive git pull deployments
const PERSISTENT_UPLOADS_BASE = process.env.UPLOADS_BASE_DIR || path.join(process.cwd(), "server", "uploads");
const uploadsDir = path.join(PERSISTENT_UPLOADS_BASE, "images");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const invoicesDir = path.join(PERSISTENT_UPLOADS_BASE, "invoices");
if (!fs.existsSync(invoicesDir)) fs.mkdirSync(invoicesDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const name = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
  fileFilter: (_req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("Only image files are allowed"));
  },
});

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Trust reverse proxy (Nginx/Cloudflare) so req.protocol returns 'https'
  app.set("trust proxy", 1);

  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Serve uploaded images statically
  app.use("/uploads/images", express.static(uploadsDir));
  app.use("/uploads/invoices", express.static(invoicesDir));

  // Single image upload endpoint - accepts multipart OR base64 JSON
  app.post("/api/upload", (req, res, next) => {
    // Check if it's a JSON base64 request
    const contentType = req.headers["content-type"] || "";
    if (contentType.includes("application/json")) {
      const { base64, mimeType } = req.body as { base64: string; mimeType: string };
      if (!base64) { res.status(400).json({ error: "No image data" }); return; }
      // Return base64 data URL directly - stored in DB
      const imageUrl = `data:${mimeType || "image/jpeg"};base64,${base64}`;
      res.json({ success: true, imageUrl, filename: null });
      return;
    }
    // Fallback: multipart upload
    upload.single("image")(req, res, (err) => {
      if (err) { res.status(400).json({ error: err.message }); return; }
      if (!req.file) { res.status(400).json({ error: "No file uploaded" }); return; }
      const imageUrl = `/uploads/images/${req.file.filename}`;
      res.json({ success: true, imageUrl, filename: req.file.filename });
    });
  });

  // Multiple images upload endpoint - accepts multipart OR base64 JSON array
  app.post("/api/upload-multiple", (req, res, next) => {
    const contentType = req.headers["content-type"] || "";
    if (contentType.includes("application/json")) {
      const { images } = req.body as { images: Array<{ base64: string; mimeType: string }> };
      if (!images || images.length === 0) { res.status(400).json({ error: "No images" }); return; }
      const uploaded = images.map(img => ({
        imageUrl: `data:${img.mimeType || "image/jpeg"};base64,${img.base64}`,
        filename: null,
      }));
      res.json({ success: true, images: uploaded });
      return;
    }
    // Fallback: multipart upload
    upload.array("images", 7)(req, res, (err) => {
      if (err) { res.status(400).json({ error: err.message }); return; }
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) { res.status(400).json({ error: "No files uploaded" }); return; }
      const uploaded = files.map(f => ({
        imageUrl: `/uploads/images/${f.filename}`,
        filename: f.filename,
      }));
      res.json({ success: true, images: uploaded });
    });
  });

  // Invoice download endpoint - generates on-demand from DB (works on any hosting)
  app.get("/api/invoices/:orderNumber", async (req, res) => {
    const { orderNumber } = req.params;
    try {
      // First try cached file
      const cachedPath = path.join(invoicesDir, `invoice-${orderNumber}.pdf`);
      if (fs.existsSync(cachedPath)) {
        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", `inline; filename="invoice-${orderNumber}.pdf"`);
        fs.createReadStream(cachedPath).pipe(res);
        return;
      }
      // Generate from DB on-demand
      const order = await getOrderByNumber(orderNumber);
      if (!order) {
        res.status(404).json({ error: "Order not found" });
        return;
      }
      const origin = req.headers["x-forwarded-proto"]
        ? `${req.headers["x-forwarded-proto"]}://${req.headers["x-forwarded-host"] || req.headers.host}`
        : `${req.protocol}://${req.headers.host}`;
      const invoiceUrl = `${origin}/api/invoices/${orderNumber}`;
      const waLink = generateWhatsAppLink(order as any, invoiceUrl);
      const pdfBuffer = await generateOrderPDF(order as any, waLink);
      // Cache for future requests
      try {
        fs.writeFileSync(cachedPath, pdfBuffer);
      } catch (_) {}
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `inline; filename="invoice-${orderNumber}.pdf"`);
      res.send(pdfBuffer);
    } catch (err) {
      console.error("[Invoice] Error generating PDF:", err);
      res.status(500).json({ error: "Failed to generate invoice" });
    }
  });

  // robots.txt - allow all crawlers
  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain");
    res.send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: https://kotob-group.com/sitemap.xml`);
  });

  // Dynamic sitemap.xml - includes all products, categories, blog posts, section pages
  app.get("/sitemap.xml", async (_req, res) => {
    try {
      const baseUrl = "https://kotob-group.com";
      const now = new Date().toISOString().split("T")[0];

      // Fetch all data in parallel
      const [cats, prods, sectionPages, blogPosts] = await Promise.all([
        getAllCategories().catch(() => []),
        getAllProducts().catch(() => []),
        getVisibleSectionPages().catch(() => []),
        getPublishedBlogPosts().catch(() => []),
      ]);

      // Static pages
      const staticPages = [
        { url: "/", priority: "1.0", changefreq: "weekly" },
        { url: "/shop", priority: "0.9", changefreq: "daily" },
        { url: "/contact", priority: "0.6", changefreq: "monthly" },
        { url: "/blog", priority: "0.7", changefreq: "weekly" },
      ];

      const urls: string[] = [];

      // Static pages
      for (const page of staticPages) {
        urls.push(`  <url>\n    <loc>${baseUrl}${page.url}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>${page.changefreq}</changefreq>\n    <priority>${page.priority}</priority>\n  </url>`);
      }

      // Category pages
      for (const cat of cats as any[]) {
        if (cat.slug) {
          urls.push(`  <url>\n    <loc>${baseUrl}/category/${cat.slug}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`);
        }
      }

      // Product pages
      for (const prod of prods as any[]) {
        urls.push(`  <url>\n    <loc>${baseUrl}/product/${prod.id}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`);
      }

      // Section pages
      for (const sp of sectionPages as any[]) {
        if (sp.slug) {
          urls.push(`  <url>\n    <loc>${baseUrl}/sections/${sp.slug}</loc>\n    <lastmod>${now}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>`);
        }
      }

      // Blog posts
      for (const post of blogPosts as any[]) {
        if (post.slug) {
          const lastmod = post.updatedAt ? new Date(post.updatedAt).toISOString().split("T")[0] : now;
          urls.push(`  <url>\n    <loc>${baseUrl}/blog/${post.slug}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.6</priority>\n  </url>`);
        }
      }

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>`;

      res.type("application/xml");
      res.set("Cache-Control", "public, max-age=3600");
      res.send(xml);
    } catch (err) {
      console.error("[Sitemap] Error generating sitemap:", err);
      res.status(500).send("Error generating sitemap");
    }
  });

  // Manus OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);

  // Google OAuth routes under /api/auth/google
  registerGoogleAuthRoutes(app);


  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({ router: appRouter, createContext })
  );

  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);
  if (port !== preferredPort) console.log(`Port ${preferredPort} is busy, using port ${port} instead`);

  // Seed categories if empty
  try {
    await seedCategories();
  } catch (e) {
    console.error("[Seed] categories seed failed:", e);
  }

  // Seed demo filters if empty
  try {
    await seedFilters();
  } catch (e) {
    console.error("[Seed] filters seed failed:", e);
  }

  server.listen(port, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${port}/`);
  });

  // Auto-cleanup: delete search logs older than 45 days
  const runSearchLogCleanup = async () => {
    try { await deleteOldSearchLogs(); } catch (e) { console.error("[Cleanup] Search log cleanup failed:", e); }
  };
  runSearchLogCleanup(); // run once on startup
  setInterval(runSearchLogCleanup, 24 * 60 * 60 * 1000); // then every 24 hours
}

startServer().catch(console.error);
