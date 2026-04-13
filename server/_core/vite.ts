import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

const OG_IMAGE = "https://files.manuscdn.com/user_upload_by_module/session_file/108749648/uoyuSkULxwnyAyYC.jpg";

const OG_TAGS = `
  <!-- OG injected for bots -->
  <meta property="og:type" content="website" />
  <meta property="og:url" content="https://kotob-group.com/" />
  <meta property="og:title" content="KOTOB GROUP - المصدر الشامل للمواد الأولية والعبوات" />
  <meta property="og:description" content="مجموعة نوار قطب للتجارة والصناعة - مورد متخصص في المواد الأولية الصناعية والعبوات في سوريا منذ 2005" />
  <meta property="og:image" content="${OG_IMAGE}" />
  <meta property="og:image:width" content="1920" />
  <meta property="og:image:height" content="1071" />
  <meta property="og:image:alt" content="KOTOB GROUP - مستودع المواد الأولية والعبوات" />
  <meta property="og:site_name" content="KOTOB GROUP" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="KOTOB GROUP - المصدر الشامل للمواد الأولية والعبوات" />
  <meta name="twitter:description" content="مجموعة نوار قطب للتجارة والصناعة - مورد متخصص في المواد الأولية الصناعية والعبوات في سوريا منذ 2005" />
  <meta name="twitter:image" content="${OG_IMAGE}" />`;

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  app.use(express.static(distPath));

  // fall through to index.html if the file doesn't exist
  // Inject OG tags for bots (WhatsApp, Telegram, etc.) that don't run JavaScript
  app.use("*", (req, res) => {
    const indexPath = path.resolve(distPath, "index.html");
    const userAgent = req.headers["user-agent"] || "";
    const isBot = /whatsapp|telegram|facebookexternalhit|twitterbot|linkedinbot|slackbot|discordbot|googlebot|bingbot|crawler|spider|preview/i.test(userAgent);

    if (isBot) {
      try {
        let html = fs.readFileSync(indexPath, "utf-8");
        html = html.replace("</head>", `${OG_TAGS}\n  </head>`);
        return res.status(200).set({ "Content-Type": "text/html" }).end(html);
      } catch {
        // fallback to sendFile
      }
    }

    res.sendFile(indexPath);
  });
}
