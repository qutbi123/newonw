import type { MediaInfo } from "@shared/schema";

export interface IStorage {
  cacheMediaInfo(url: string, info: MediaInfo): Promise<void>;
  getCachedMediaInfo(url: string): Promise<MediaInfo | undefined>;
  logRequest(ip: string, url: string, userAgent: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private cache: Map<string, { info: MediaInfo; timestamp: number }>;
  private requests: Array<{ ip: string; url: string; userAgent: string; timestamp: number }>;
  private readonly CACHE_TTL = 60 * 60 * 1000; // 1 hour

  constructor() {
    this.cache = new Map();
    this.requests = [];
  }

  async cacheMediaInfo(url: string, info: MediaInfo): Promise<void> {
    this.cache.set(url, {
      info,
      timestamp: Date.now(),
    });
  }

  async getCachedMediaInfo(url: string): Promise<MediaInfo | undefined> {
    const cached = this.cache.get(url);
    if (!cached) return undefined;

    // Check if cache is expired
    if (Date.now() - cached.timestamp > this.CACHE_TTL) {
      this.cache.delete(url);
      return undefined;
    }

    return cached.info;
  }

  async logRequest(ip: string, url: string, userAgent: string): Promise<void> {
    this.requests.push({
      ip,
      url,
      userAgent,
      timestamp: Date.now(),
    });

    // Keep only last 1000 requests
    if (this.requests.length > 1000) {
      this.requests = this.requests.slice(-1000);
    }
  }

  // Rate limiting helper
  getRecentRequests(ip: string, timeWindow: number = 60000): number {
    const now = Date.now();
    return this.requests.filter(
      req => req.ip === ip && now - req.timestamp < timeWindow
    ).length;
  }
}

export const storage = new MemStorage();
