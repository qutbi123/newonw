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
  const sanitizedUrl = sanitizeUrl(url);
  
  // First attempt with most aggressive bot bypass
  const configs = [
    // Config 1: Full bot bypass with cookies and headers
    [
      '--dump-json',
      '--no-warnings',
      '--no-playlist',
      '--format-sort', 'res,ext:mp4:m4a',
      '--no-check-certificate',
      '--cookies', 'server/yt-dlp-cookies.txt',
      '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      '--add-header', 'Accept-Language:en-US,en;q=0.9',
      '--add-header', 'Accept:text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
      '--add-header', 'Accept-Encoding:gzip, deflate, br',
      '--add-header', 'Referer:https://www.google.com/',
      '--extractor-retries', '15',
      '--fragment-retries', '15',
      '--retry-sleep', 'exp=2:30',
      '--sleep-interval', '5',
      '--max-sleep-interval', '60',
      '--force-ipv4',
      '--geo-bypass',
      '--geo-bypass-country', 'US',
      '--ignore-errors',
      '--extractor-args', 'youtube:skip=dash,hls',
      '--extractor-args', 'youtube:player_skip=configs,webpage',
      sanitizedUrl
    ],
    // Config 2: Mobile fallback
    [
      '--dump-json',
      '--no-warnings',
      '--no-playlist',
      '--user-agent', 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
      '--extractor-retries', '20',
      '--retry-sleep', 'linear=5:120',
      '--sleep-interval', '10',
      '--force-ipv4',
      '--ignore-errors',
      sanitizedUrl
    ]
  ];
  
  for (let i = 0; i < configs.length; i++) {
    try {
      const result = await tryExtraction(configs[i]);
      return result;
    } catch (error) {
      console.log(`Extraction attempt ${i + 1} failed:`, error instanceof Error ? error.message : 'Unknown error');
      if (i === configs.length - 1) {
        throw error;
      }
      // Wait before next attempt
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
  
  throw new Error('All extraction methods failed');
}

async function tryExtraction(config: string[]): Promise<any> {
  return new Promise((resolve, reject) => {
    const ytdlp = spawn('yt-dlp', config);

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
    .filter(format => {
      // Keep formats that have a URL and either video or audio codec
      return format.url && (
        (format.vcodec && format.vcodec !== 'none') || 
        (format.acodec && format.acodec !== 'none')
      );
    })
    .map(format => ({
      format_id: format.format_id,
      ext: format.ext,
      quality: format.format_note || format.quality || `${format.height || format.abr || 'Unknown'}`,
      filesize: format.filesize,
      vcodec: format.vcodec === 'none' ? undefined : format.vcodec,
      acodec: format.acodec === 'none' ? undefined : format.acodec,
      fps: format.fps,
      tbr: format.tbr || format.abr,
      url: format.url,
      height: format.height,
      width: format.width,
      abr: format.abr,
    }))
    .sort((a, b) => {
      // Separate video and audio formats
      const aIsVideo = a.vcodec && a.vcodec !== 'none';
      const bIsVideo = b.vcodec && b.vcodec !== 'none';
      
      if (aIsVideo && bIsVideo) {
        // Sort video formats by height (resolution)
        return (b.height || 0) - (a.height || 0);
      }
      
      if (!aIsVideo && !bIsVideo) {
        // Sort audio formats by bitrate
        return (b.tbr || b.abr || 0) - (a.tbr || a.abr || 0);
      }
      
      // Video formats come first
      return aIsVideo ? -1 : 1;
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

  // Download endpoint that proxies the video stream to avoid CORS issues
  app.get("/api/download/:formatId", async (req: Request, res: Response) => {
    try {
      const { formatId } = req.params;
      const { url: videoUrl } = req.query;

      if (!videoUrl || typeof videoUrl !== 'string') {
        return res.status(400).json({ error: "Video URL is required" });
      }

      const sanitizedUrl = sanitizeUrl(videoUrl);
      
      // Get media info first to get title for filename
      const infoProcess = spawn('yt-dlp', [
        '--dump-json',
        '--no-warnings',
        '--no-playlist',
        '--cookies', 'server/yt-dlp-cookies.txt',
        '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
        '--add-header', 'Accept-Language:en-US,en;q=0.9',
        '--add-header', 'Accept:text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
        '--add-header', 'Accept-Encoding:gzip, deflate, br',
        '--add-header', 'DNT:1',
        '--add-header', 'Sec-Fetch-Dest:document',
        '--add-header', 'Sec-Fetch-Mode:navigate',
        '--add-header', 'Sec-Fetch-Site:none',
        '--add-header', 'Sec-Fetch-User:?1',
        '--extractor-retries', '10',
        '--retry-sleep', 'exp=1:15',
        '--force-ipv4',
        '--geo-bypass',
        '--geo-bypass-country', 'US',
        '--ignore-errors',
        '--extractor-args', 'youtube:skip=dash,hls',
        '--extractor-args', 'youtube:player_skip=configs,webpage',
        sanitizedUrl
      ]);

      let infoData = '';
      infoProcess.stdout.on('data', (chunk) => {
        infoData += chunk.toString();
      });

      infoProcess.on('close', (code) => {
        if (code === 0) {
          try {
            const info = JSON.parse(infoData);
            const title = info.title || 'download';
            const ext = info.formats?.find((f: any) => f.format_id === formatId)?.ext || 'mp4';
            
            // Now get the direct download URL
            const ytdlp = spawn('yt-dlp', [
              '--get-url',
              '--format', formatId,
              '--no-warnings',
              '--cookies', 'server/yt-dlp-cookies.txt',
              '--user-agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
              '--add-header', 'Accept-Language:en-US,en;q=0.9',
              '--add-header', 'Accept:text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
              '--add-header', 'Accept-Encoding:gzip, deflate, br',
              '--add-header', 'DNT:1',
              '--add-header', 'Sec-Fetch-Dest:document',
              '--add-header', 'Sec-Fetch-Mode:navigate',
              '--add-header', 'Sec-Fetch-Site:none',
              '--add-header', 'Sec-Fetch-User:?1',
              '--extractor-retries', '10',
              '--retry-sleep', 'exp=1:15',
              '--force-ipv4',
              '--geo-bypass',
              '--geo-bypass-country', 'US',
              '--ignore-errors',
              '--extractor-args', 'youtube:skip=dash,hls',
              '--extractor-args', 'youtube:player_skip=configs,webpage',
              sanitizedUrl
            ]);

            let directUrl = '';
            let error = '';

            ytdlp.stdout.on('data', (chunk) => {
              directUrl += chunk.toString();
            });

            ytdlp.stderr.on('data', (chunk) => {
              error += chunk.toString();
            });

            ytdlp.on('close', async (urlCode) => {
              if (urlCode === 0 && directUrl.trim()) {
                try {
                  // Fetch and stream the content
                  const fetch = (await import('node-fetch')).default;
                  const response = await fetch(directUrl.trim(), {
                    headers: {
                      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                    }
                  });

                  if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                  }

                  // Set headers for download
                  const filename = `${title.replace(/[^a-zA-Z0-9\s]/g, '').substring(0, 50)}.${ext}`;
                  res.setHeader('Content-Type', 'application/octet-stream');
                  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
                  res.setHeader('Cache-Control', 'no-cache');
                  
                  if (response.headers.get('content-length')) {
                    res.setHeader('Content-Length', response.headers.get('content-length')!);
                  }

                  // Stream the response
                  response.body?.pipe(res);
                } catch (streamError) {
                  console.error('Streaming error:', streamError);
                  res.status(500).json({ 
                    success: false, 
                    error: "Failed to stream content" 
                  });
                }
              } else {
                console.error('yt-dlp URL fetch failed:', error);
                res.status(400).json({ 
                  success: false, 
                  error: error || "Failed to get download URL" 
                });
              }
            });
          } catch (parseError) {
            console.error('JSON parse error:', parseError);
            res.status(500).json({ 
              success: false, 
              error: "Failed to parse media info" 
            });
          }
        } else {
          res.status(400).json({ 
            success: false, 
            error: "Failed to get media info" 
          });
        }
      });

    } catch (error) {
      console.error("Download error:", error);
      res.status(500).json({ 
        success: false, 
        error: "Internal server error" 
      });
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
