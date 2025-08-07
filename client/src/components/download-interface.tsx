import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Loader2, Download, Clipboard, AlertCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { DownloadRequest, DownloadResponse, MediaInfo, Format } from "@shared/schema";

export function DownloadInterface() {
  const [url, setUrl] = useState("");
  const [mediaInfo, setMediaInfo] = useState<MediaInfo | null>(null);
  const { toast } = useToast();

  const fetchMutation = useMutation({
    mutationFn: async (data: DownloadRequest): Promise<DownloadResponse> => {
      const response = await apiRequest("POST", "/api/fetch", data);
      return response.json();
    },
    onSuccess: (data) => {
      if (data.success && data.data) {
        setMediaInfo(data.data);
        toast({
          title: "Success!",
          description: "Media information fetched successfully.",
        });
      } else {
        toast({
          title: "Error",
          description: data.error || "Failed to fetch media information.",
          variant: "destructive",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An unexpected error occurred.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      toast({
        title: "Error",
        description: "Please enter a valid URL.",
        variant: "destructive",
      });
      return;
    }
    fetchMutation.mutate({ url: url.trim() });
  };

  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      setUrl(text);
      toast({
        title: "Pasted!",
        description: "URL pasted from clipboard.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to read from clipboard.",
        variant: "destructive",
      });
    }
  };

  const handleClear = () => {
    setUrl("");
    setMediaInfo(null);
  };

  const handleDownload = (format: Format) => {
    if (!mediaInfo) return;
    
    // Create download URL that streams through our backend
    const downloadUrl = `/api/download/${format.format_id}?url=${encodeURIComponent(url)}`;
    
    // Open in new tab to trigger download
    window.open(downloadUrl, '_blank');
    
    toast({
      title: "Download Started",
      description: `Download started for ${format.quality} format.`,
    });
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Unknown size";
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`;
  };

  const getQualityBadgeColor = (quality: string) => {
    if (quality.includes("with audio")) return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    if (quality.includes("video only")) return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
    if (quality.includes("audio")) return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    if (quality.includes("1080") || quality.includes("2160")) return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    if (quality.includes("720")) return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    if (quality.includes("480")) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  };

  const getFormatTypeIcon = (format: any) => {
    if (format.format_type === 'video+audio') return '🎬';
    if (format.format_type === 'audio-only') return '🎵';
    if (format.format_type === 'video-only') return '📹';
    return '📁';
  };

  // Group formats by type - prioritize video+audio formats
  const videoAudioFormats = mediaInfo?.formats.filter((f: any) => f.format_type === 'video+audio') || [];
  const videoOnlyFormats = mediaInfo?.formats.filter((f: any) => f.format_type === 'video-only') || [];
  const audioOnlyFormats = mediaInfo?.formats.filter((f: any) => f.format_type === 'audio-only') || [];
  
  // For backward compatibility with existing tabs - prioritize combined formats
  const videoFormats = [...videoAudioFormats, ...videoOnlyFormats];
  const audioFormats = audioOnlyFormats;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* URL Input Section */}
      <Card className="shadow-xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold">Paste Your Video URL</CardTitle>
          <p className="text-muted-foreground">Support for all major platforms - just paste and download</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Input
                type="url"
                placeholder="https://www.youtube.com/watch?v=example or any supported platform URL..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="pr-12 h-12 text-lg"
                disabled={fetchMutation.isPending}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 transform -translate-y-1/2"
                onClick={handlePasteFromClipboard}
                title="Paste from clipboard"
              >
                <Clipboard className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                type="submit"
                disabled={fetchMutation.isPending || !url.trim()}
                className="flex-1 h-12 text-lg font-semibold bg-gradient-to-r from-primary to-blue-600 hover:from-primary/90 hover:to-blue-600/90"
              >
                {fetchMutation.isPending ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Fetching...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5 mr-2" />
                    Fetch Media Options
                  </>
                )}
              </Button>
              
              <Button
                type="button"
                variant="outline"
                onClick={handleClear}
                className="h-12 px-8"
              >
                Clear
              </Button>
            </div>
          </form>

          {fetchMutation.isPending && (
            <div className="text-center py-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                <span className="text-lg font-medium">Fetching media information...</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div className="bg-gradient-to-r from-primary to-blue-600 h-2 rounded-full animate-pulse" style={{ width: "60%" }} />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Download Options */}
      {mediaInfo && (
        <div className="space-y-6">
          {/* Media Info */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                {mediaInfo.thumbnail && (
                  <img
                    src={mediaInfo.thumbnail}
                    alt="Video thumbnail"
                    className="w-24 h-16 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1">
                  <h3 className="text-lg font-semibold mb-2">{mediaInfo.title}</h3>
                  {mediaInfo.uploader && (
                    <p className="text-sm text-muted-foreground mb-1">{mediaInfo.uploader}</p>
                  )}
                  {mediaInfo.duration && (
                    <p className="text-sm text-muted-foreground">
                      Duration: {Math.floor(mediaInfo.duration / 60)}:{(mediaInfo.duration % 60).toString().padStart(2, '0')}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Download Tabs */}
          <Card>
            <Tabs defaultValue="video" className="w-full">
              <CardHeader className="pb-0">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="video" className="flex items-center">
                    <Download className="w-4 h-4 mr-2" />
                    Video Downloads ({videoFormats.length})
                  </TabsTrigger>
                  <TabsTrigger value="audio" className="flex items-center">
                    <Download className="w-4 h-4 mr-2" />
                    Audio Downloads ({audioFormats.length})
                  </TabsTrigger>
                </TabsList>
              </CardHeader>
              
              <CardContent className="pt-6">
                <TabsContent value="video" className="space-y-3">
                  {videoFormats.length > 0 ? (
                    videoFormats.map((format, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-3">
                            <Badge className={getQualityBadgeColor(format.quality)}>
                              {format.quality}
                            </Badge>
                            <span className="text-sm font-medium">{format.ext.toUpperCase()}</span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {formatFileSize(format.filesize)}
                            {format.vcodec && format.vcodec !== 'none' && (
                              <> • {format.vcodec}</>
                            )}
                          </div>
                        </div>
                        <Button
                          onClick={() => handleDownload(format)}
                          className="download-btn"
                          size="sm"
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                      No video formats available
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="audio" className="space-y-3">
                  {audioFormats.length > 0 ? (
                    audioFormats.map((format, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="flex items-center space-x-3">
                            <Badge className={getQualityBadgeColor(format.quality)}>
                              {format.tbr ? `${Math.round(format.tbr)}kbps` : format.quality}
                            </Badge>
                            <span className="text-sm font-medium">{format.ext.toUpperCase()}</span>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {formatFileSize(format.filesize)}
                            {format.acodec && format.acodec !== 'none' && (
                              <> • {format.acodec}</>
                            )}
                          </div>
                        </div>
                        <Button
                          onClick={() => handleDownload(format)}
                          className="download-btn"
                          size="sm"
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2" />
                      No audio formats available
                    </div>
                  )}
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
      )}
    </div>
  );
}
