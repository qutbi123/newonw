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

// Generate random session data to avoid detection
function generateRandomSession() {
  const userAgents = [
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2.1 Safari/605.1.15',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1'
  ];
  
  const referers = [
    'https://www.google.com/',
    'https://www.bing.com/',
    'https://duckduckgo.com/',
    'https://www.youtube.com/',
    'https://music.youtube.com/'
  ];
  
  return {
    userAgent: userAgents[Math.floor(Math.random() * userAgents.length)],
    referer: referers[Math.floor(Math.random() * referers.length)]
  };
}

async function fetchMediaInfo(url: string): Promise<any> {
  const sanitizedUrl = sanitizeUrl(url);
  
  // Try different URL formats first
  const urlVariants = [
    sanitizedUrl,
    sanitizedUrl.replace('youtube.com', 'youtu.be'),
    sanitizedUrl.replace('youtu.be', 'youtube.com')
  ].filter((url, index, self) => self.indexOf(url) === index); // Remove duplicates
  
  for (const urlVariant of urlVariants) {
    try {
      const result = await tryMultipleExtractionMethods(urlVariant);
      
      // Enhance the result with better format information
      if (result && result.formats) {
        result.formats = processFormats(result.formats);
        
        // Add format statistics for user info
        const stats = {
          total_formats: result.formats.length,
          video_audio_formats: result.formats.filter((f: any) => f.format_type === 'video+audio').length,
          audio_only_formats: result.formats.filter((f: any) => f.format_type === 'audio-only').length,
          video_only_formats: result.formats.filter((f: any) => f.format_type === 'video-only').length
        };
        result.format_stats = stats;
        
        // Recommend best format (highest quality video+audio)
        const bestCombined = result.formats.find((f: any) => f.format_type === 'video+audio');
        if (bestCombined) {
          result.recommended_format = bestCombined.format_id;
        }
      }
      
      return result;
    } catch (error) {
      console.log(`URL variant ${urlVariant} failed:`, error instanceof Error ? error.message : 'Unknown error');
    }
  }
  
  throw new Error('All URL variants and extraction methods failed');
}

async function tryMultipleExtractionMethods(url: string): Promise<any> {
  const session = generateRandomSession();
  
  const configs = [
    // Method 1: Aggressive bypass with randomized session (prioritize combined formats)
    [
      '--dump-json',
      '--no-warnings',
      '--no-playlist',
      '--no-check-certificate',
      '--format-sort', '+hasaud,+hasvid,res,ext:mp4:m4a',
      '--user-agent', session.userAgent,
      '--add-header', 'Accept-Language:en-US,en;q=0.9,es;q=0.8',
      '--add-header', 'Accept:text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
      '--add-header', 'Accept-Encoding:gzip, deflate, br',
      '--add-header', `Referer:${session.referer}`,
      '--add-header', 'DNT:1',
      '--add-header', 'Upgrade-Insecure-Requests:1',
      '--add-header', 'Sec-Fetch-Dest:document',
      '--add-header', 'Sec-Fetch-Mode:navigate',
      '--add-header', 'Sec-Fetch-Site:cross-site',
      '--add-header', 'Sec-Fetch-User:?1',
      '--extractor-retries', '25',
      '--fragment-retries', '25',
      '--retry-sleep', 'exp=3:60',
      '--sleep-interval', '10',
      '--max-sleep-interval', '120',
      '--force-ipv4',
      '--geo-bypass',
      '--geo-bypass-country', 'US',
      '--ignore-errors',
      '--no-abort-on-unavailable-fragment',
      '--extractor-args', 'youtube:skip=dash,hls',
      '--extractor-args', 'youtube:player_skip=configs,webpage',
      '--extractor-args', 'youtube:player_client=web',
      url
    ],
    // Method 2: TV client bypass
    [
      '--dump-json',
      '--no-warnings',
      '--no-playlist',
      '--user-agent', 'Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) Version/6.0 TV Safari/537.36',
      '--extractor-args', 'youtube:player_client=tv_embedded',
      '--extractor-retries', '30',
      '--retry-sleep', 'linear=10:180',
      '--sleep-interval', '15',
      '--force-ipv4',
      '--ignore-errors',
      url
    ],
    // Method 3: Android client bypass
    [
      '--dump-json',
      '--no-warnings',
      '--no-playlist',
      '--user-agent', 'com.google.android.youtube/19.09.37 (Linux; U; Android 13; US) gzip',
      '--extractor-args', 'youtube:player_client=android',
      '--extractor-retries', '35',
      '--retry-sleep', 'exp=5:120',
      '--sleep-interval', '20',
      '--ignore-errors',
      url
    ],
    // Method 4: iOS client bypass
    [
      '--dump-json',
      '--no-warnings', 
      '--no-playlist',
      '--user-agent', 'com.google.ios.youtube/19.09.3 (iPhone16,2; U; CPU iOS 17_2_1 like Mac OS X;)',
      '--extractor-args', 'youtube:player_client=ios',
      '--extractor-retries', '40',
      '--retry-sleep', 'linear=15:300',
      '--sleep-interval', '25',
      '--ignore-errors',
      url
    ]
  ];
  
  for (let i = 0; i < configs.length; i++) {
    try {
      console.log(`Trying extraction method ${i + 1}/4...`);
      const result = await tryExtraction(configs[i]);
      console.log(`Extraction method ${i + 1} succeeded!`);
      return result;
    } catch (error) {
      console.log(`Extraction method ${i + 1} failed:`, error instanceof Error ? error.message : 'Unknown error');
      if (i < configs.length - 1) {
        // Progressive delay between attempts
        const delay = (i + 1) * 15000; // 15s, 30s, 45s delays
        console.log(`Waiting ${delay/1000}s before next attempt...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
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

    // Extended timeout for complex extractions
    setTimeout(() => {
      ytdlp.kill();
      reject(new Error('Request timeout'));
    }, 180000); // 3 minutes timeout
  });
}

async function getDirectDownloadUrl(url: string, formatId: string): Promise<string | null> {
  const session = generateRandomSession();
  
  const configs = [
    // Method 1: Android client (this one worked for fetching)
    [
      '--get-url',
      '--format', formatId,
      '--no-warnings',
      '--user-agent', 'com.google.android.youtube/19.09.37 (Linux; U; Android 13; US) gzip',
      '--extractor-args', 'youtube:player_client=android',
      '--extractor-retries', '35',
      '--retry-sleep', 'exp=5:120',
      '--sleep-interval', '20',
      '--ignore-errors',
      url
    ],
    // Method 2: iOS client fallback
    [
      '--get-url',
      '--format', formatId,
      '--no-warnings', 
      '--user-agent', 'com.google.ios.youtube/19.09.3 (iPhone16,2; U; CPU iOS 17_2_1 like Mac OS X;)',
      '--extractor-args', 'youtube:player_client=ios',
      '--extractor-retries', '40',
      '--retry-sleep', 'linear=15:300',
      '--sleep-interval', '25',
      '--ignore-errors',
      url
    ],
    // Method 3: TV client
    [
      '--get-url',
      '--format', formatId,
      '--no-warnings',
      '--user-agent', 'Mozilla/5.0 (SMART-TV; LINUX; Tizen 6.0) AppleWebKit/537.36 (KHTML, like Gecko) Version/6.0 TV Safari/537.36',
      '--extractor-args', 'youtube:player_client=tv_embedded',
      '--extractor-retries', '30',
      '--retry-sleep', 'linear=10:180',
      '--sleep-interval', '15',
      '--force-ipv4',
      '--ignore-errors',
      url
    ]
  ];
  
  for (let i = 0; i < configs.length; i++) {
    try {
      console.log(`Trying download URL extraction method ${i + 1}/3...`);
      const directUrl = await tryDirectUrlExtraction(configs[i]);
      if (directUrl && directUrl.trim()) {
        console.log(`Download URL extraction method ${i + 1} succeeded!`);
        return directUrl.trim();
      }
    } catch (error) {
      console.log(`Download URL extraction method ${i + 1} failed:`, error instanceof Error ? error.message : 'Unknown error');
      if (i < configs.length - 1) {
        // Wait before next attempt
        const delay = (i + 1) * 10000; // 10s, 20s delays
        console.log(`Waiting ${delay/1000}s before next download attempt...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  return null;
}

async function tryDirectUrlExtraction(config: string[]): Promise<string> {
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
      if (code === 0 && data.trim()) {
        resolve(data.trim());
      } else {
        reject(new Error(error || 'Failed to get direct URL'));
      }
    });

    ytdlp.on('error', (err) => {
      reject(new Error(`yt-dlp error: ${err.message}`));
    });

    // Timeout for URL extraction
    setTimeout(() => {
      ytdlp.kill();
      reject(new Error('URL extraction timeout'));
    }, 120000); // 2 minutes timeout
  });
}

function processFormats(formats: any[]): any[] {
  const validFormats = formats
    .filter(format => {
      // Keep formats that have a URL and either video or audio codec
      return format.url && (
        (format.vcodec && format.vcodec !== 'none') || 
        (format.acodec && format.acodec !== 'none')
      );
    })
    .map(format => {
      const hasVideo = format.vcodec && format.vcodec !== 'none';
      const hasAudio = format.acodec && format.acodec !== 'none';
      
      let formatType = 'unknown';
      let displayQuality = '';
      
      if (hasVideo && hasAudio) {
        formatType = 'video+audio';
        displayQuality = `${format.height || 'Unknown'}p (with audio)`;
      } else if (hasVideo && !hasAudio) {
        formatType = 'video-only';
        displayQuality = `${format.height || 'Unknown'}p (video only)`;
      } else if (!hasVideo && hasAudio) {
        formatType = 'audio-only';
        displayQuality = `${format.abr || format.tbr || 'Unknown'}kbps audio`;
      }
      
      return {
        format_id: format.format_id,
        ext: format.ext,
        quality: displayQuality,
        format_note: format.format_note,
        filesize: format.filesize,
        vcodec: hasVideo ? format.vcodec : undefined,
        acodec: hasAudio ? format.acodec : undefined,
        fps: format.fps,
        tbr: format.tbr || format.abr,
        url: format.url,
        height: format.height,
        width: format.width,
        abr: format.abr,
        format_type: formatType,
        has_video: hasVideo,
        has_audio: hasAudio
      };
    });
  
  // Prioritize formats with both video and audio
  const combinedFormats = validFormats.filter(f => f.format_type === 'video+audio');
  const videoOnlyFormats = validFormats.filter(f => f.format_type === 'video-only');
  const audioOnlyFormats = validFormats.filter(f => f.format_type === 'audio-only');
  
  // Sort each category
  combinedFormats.sort((a, b) => (b.height || 0) - (a.height || 0));
  videoOnlyFormats.sort((a, b) => (b.height || 0) - (a.height || 0));
  audioOnlyFormats.sort((a, b) => (b.tbr || b.abr || 0) - (a.tbr || a.abr || 0));
  
  // Limit to max 5 video+audio formats but ensure variety in quality levels
  const maxVideoAudioFormats = 5;
  const selectedCombinedFormats = [];
  const qualityLevels = new Set();
  
  // First pass: get different quality levels
  for (const format of combinedFormats) {
    const quality = format.height || 0;
    if (selectedCombinedFormats.length < maxVideoAudioFormats && !qualityLevels.has(quality)) {
      selectedCombinedFormats.push(format);
      qualityLevels.add(quality);
    }
  }
  
  // Second pass: fill remaining slots with any remaining formats
  for (const format of combinedFormats) {
    if (selectedCombinedFormats.length < maxVideoAudioFormats && !selectedCombinedFormats.includes(format)) {
      selectedCombinedFormats.push(format);
    }
  }
  
  // Return selected combined formats first, then audio-only, then video-only
  return [...selectedCombinedFormats, ...audioOnlyFormats, ...videoOnlyFormats];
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
      const mediaInfo = await fetchMediaInfo(url);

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
      
      // Get media info using the same advanced bypass methods
      let mediaInfo;
      try {
        mediaInfo = await fetchMediaInfo(sanitizedUrl);
      } catch (error) {
        return res.status(400).json({ 
          success: false, 
          error: "Failed to get media info: " + (error instanceof Error ? error.message : 'Unknown error')
        });
      }
      
      const title = mediaInfo.title || 'download';
      const requestedFormat = mediaInfo.formats?.find((f: any) => f.format_id === formatId);
      
      if (!requestedFormat) {
        return res.status(400).json({ 
          success: false, 
          error: `Format ${formatId} not available. Available formats: ${mediaInfo.formats?.map((f: any) => f.format_id).join(', ')}`
        });
      }
      
      const ext = requestedFormat.ext || 'mp4';
      
      // Try to get the direct download URL using multiple methods
      try {
        const directUrl = await getDirectDownloadUrl(sanitizedUrl, formatId);
        
        if (!directUrl) {
          return res.status(400).json({ 
            success: false, 
            error: "Could not generate download URL"
          });
        }
        
        // Fetch and stream the content
        const fetch = (await import('node-fetch')).default;
        const session = generateRandomSession();
        const response = await fetch(directUrl, {
          headers: {
            'User-Agent': session.userAgent,
            'Referer': session.referer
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
        
      } catch (downloadError) {
        console.error('Download error:', downloadError);
        res.status(500).json({ 
          success: false, 
          error: "Failed to download: " + (downloadError instanceof Error ? downloadError.message : 'Unknown error')
        });
      }
      // This code block was replaced with the new implementation above

      // This code block was replaced with the above implementation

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
