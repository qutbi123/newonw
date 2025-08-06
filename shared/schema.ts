import { z } from "zod";

export const downloadRequestSchema = z.object({
  url: z.string().url("Invalid URL format"),
  platform: z.string().optional(),
});

export const formatSchema = z.object({
  format_id: z.string(),
  ext: z.string(),
  quality: z.string(),
  filesize: z.number().optional(),
  vcodec: z.string().optional(),
  acodec: z.string().optional(),
  fps: z.number().optional(),
  tbr: z.number().optional(),
  url: z.string(),
  height: z.number().optional(),
  width: z.number().optional(),
  abr: z.number().optional(),
});

export const mediaInfoSchema = z.object({
  id: z.string(),
  title: z.string(),
  uploader: z.string().optional(),
  duration: z.number().optional(),
  thumbnail: z.string().optional(),
  description: z.string().optional(),
  upload_date: z.string().optional(),
  view_count: z.number().optional(),
  formats: z.array(formatSchema),
});

export const downloadResponseSchema = z.object({
  success: z.boolean(),
  data: mediaInfoSchema.optional(),
  error: z.string().optional(),
});

export type DownloadRequest = z.infer<typeof downloadRequestSchema>;
export type Format = z.infer<typeof formatSchema>;
export type MediaInfo = z.infer<typeof mediaInfoSchema>;
export type DownloadResponse = z.infer<typeof downloadResponseSchema>;

export const supportedPlatforms = [
  { name: "YouTube", domain: "youtube.com", icon: "youtube" },
  { name: "Instagram", domain: "instagram.com", icon: "instagram" },
  { name: "TikTok", domain: "tiktok.com", icon: "tiktok" },
  { name: "Facebook", domain: "facebook.com", icon: "facebook" },
  { name: "X (Twitter)", domain: "twitter.com", icon: "twitter" },
  { name: "Vimeo", domain: "vimeo.com", icon: "vimeo" },
] as const;
