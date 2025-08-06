import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { downloadRequestSchema, downloadResponseSchema, type DownloadResponse } from "@shared/schema";
import { spawn } from "child_process";
import rateLimit from "express-rate-limit";
import helmet from "helmet";

// Rate limiting middleware
const downloadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: { error: "Too many download requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false,
});

function sanitizeUrl(url: string): string {
  // Remove any potential command injection characters
  return url.replace(/[;&|`$(){}[\]]/g, '');
}

async function fetchMediaInfo(url: string): Promise<any> {
  return new Promise((resolve, reject) => {
    const sanitizedUrl = sanitizeUrl(url);
    
    const ytdlp = spawn('yt-dlp', [
      '--dump-json',
      '--no-warnings',
      '--no-playlist',
      sanitizedUrl
    ]);

    let data = '';
    let error = '';

    ytdlp.stdout.on('data', (chunk) => {
      data += chunk.toString();
    });

    ytdlp.stderr.on('data', (chunk) => {
      error += chunk.toString();
    });

    ytdlp.on('close', (code) => {
      if (code === 0) {
        try {
          const info = JSON.parse(data);
          resolve(info);
        } catch (parseError) {
          reject(new Error('Failed to parse media information'));
        }
      } else {
        reject(new Error(error || 'Failed to fetch media information'));
      }
    });

    ytdlp.on('error', (err) => {
      reject(new Error(`yt-dlp error: ${err.message}`));
    });

    // Set timeout
    setTimeout(() => {
      ytdlp.kill();
      reject(new Error('Request timeout'));
    }, 30000);
  });
}

function processFormats(formats: any[]): any[] {
  return formats
    .filter(format => format.url && (format.vcodec !== 'none' || format.acodec !== 'none'))
    .map(format => ({
      format_id: format.format_id,
      ext: format.ext,
      quality: format.format_note || format.quality || 'Unknown',
      filesize: format.filesize,
      vcodec: format.vcodec === 'none' ? undefined : format.vcodec,
      acodec: format.acodec === 'none' ? undefined : format.acodec,
      fps: format.fps,
      tbr: format.tbr,
      url: format.url,
    }))
    .sort((a, b) => {
      // Sort video formats by quality
      if (a.vcodec && b.vcodec) {
        const qualityOrder = ['2160p', '1440p', '1080p', '720p', '480p', '360p', '240p', '144p'];
        const aIndex = qualityOrder.findIndex(q => a.quality.includes(q));
        const bIndex = qualityOrder.findIndex(q => b.quality.includes(q));
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
      }
      
      // Sort audio formats by bitrate
      if (a.acodec && b.acodec && !a.vcodec && !b.vcodec) {
        return (b.tbr || 0) - (a.tbr || 0);
      }
      
      return 0;
    });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Security middleware
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "http:"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "http://localhost:*", "ws://localhost:*"],
        connectSrc: ["'self'", "http://localhost:*", "ws://localhost:*"],
      },
    },
  }));

  // CORS middleware
  app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    res.header("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    next();
  });

  // Health check endpoint
  app.get("/api/health", (req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Fetch media information endpoint
  app.post("/api/fetch", downloadLimiter, async (req: Request, res: Response) => {
    try {
      const clientIp = req.ip || req.connection.remoteAddress || 'unknown';
      const userAgent = req.get('User-Agent') || 'unknown';
      
      // Validate request body
      const validation = downloadRequestSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          success: false,
          error: "Invalid request format. Please provide a valid URL.",
        } as DownloadResponse);
      }

      const { url } = validation.data;

      // Log the request
      await storage.logRequest(clientIp, url, userAgent);

      // Check cache first
      const cached = await storage.getCachedMediaInfo(url);
      if (cached) {
        return res.json({
          success: true,
          data: cached,
        } as DownloadResponse);
      }

      // Fetch media info using yt-dlp
      const rawInfo = await fetchMediaInfo(url);
      
      const mediaInfo = {
        id: rawInfo.id,
        title: rawInfo.title,
        uploader: rawInfo.uploader,
        duration: rawInfo.duration,
        thumbnail: rawInfo.thumbnail,
        description: rawInfo.description,
        upload_date: rawInfo.upload_date,
        view_count: rawInfo.view_count,
        formats: processFormats(rawInfo.formats || []),
      };

      // Cache the result
      await storage.cacheMediaInfo(url, mediaInfo);

      res.json({
        success: true,
        data: mediaInfo,
      } as DownloadResponse);

    } catch (error) {
      console.error("Download error:", error);
      
      let errorMessage = "An unexpected error occurred";
      if (error instanceof Error) {
        if (error.message.includes('Unsupported URL')) {
          errorMessage = "Unsupported platform or invalid URL";
        } else if (error.message.includes('Video unavailable')) {
          errorMessage = "Video is unavailable or private";
        } else if (error.message.includes('timeout')) {
          errorMessage = "Request timeout. Please try again.";
        } else {
          errorMessage = error.message;
        }
      }

      res.status(400).json({
        success: false,
        error: errorMessage,
      } as DownloadResponse);
    }
  });

  // Get supported platforms
  app.get("/api/platforms", (req: Request, res: Response) => {
    res.json({
      platforms: [
        { name: "YouTube", domain: "youtube.com", icon: "youtube" },
        { name: "Instagram", domain: "instagram.com", icon: "instagram" },
        { name: "TikTok", domain: "tiktok.com", icon: "tiktok" },
        { name: "Facebook", domain: "facebook.com", icon: "facebook" },
        { name: "X (Twitter)", domain: "twitter.com", icon: "twitter" },
        { name: "Vimeo", domain: "vimeo.com", icon: "vimeo" },
      ],
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
