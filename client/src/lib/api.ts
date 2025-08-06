import { apiRequest } from "@/lib/queryClient";
import type { DownloadRequest, DownloadResponse } from "@shared/schema";

export const api = {
  fetchMediaInfo: async (data: DownloadRequest): Promise<DownloadResponse> => {
    const response = await apiRequest("POST", "/api/fetch", data);
    return response.json();
  },

  health: async () => {
    const response = await apiRequest("GET", "/api/health");
    return response.json();
  },

  getPlatforms: async () => {
    const response = await apiRequest("GET", "/api/platforms");
    return response.json();
  },
};
