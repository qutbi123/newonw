import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

const platforms = [
  {
    name: "YouTube",
    domain: "youtube.com",
    color: "hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-200 dark:hover:border-red-800",
    icon: "📺",
  },
  {
    name: "Instagram", 
    domain: "instagram.com",
    color: "hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:border-pink-200 dark:hover:border-pink-800",
    icon: "📷",
  },
  {
    name: "TikTok",
    domain: "tiktok.com", 
    color: "hover:bg-black hover:bg-opacity-5 dark:hover:bg-slate-600 hover:border-gray-300 dark:hover:border-gray-600",
    icon: "🎵",
  },
  {
    name: "Facebook",
    domain: "facebook.com",
    color: "hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-200 dark:hover:border-blue-800", 
    icon: "👥",
  },
  {
    name: "X (Twitter)",
    domain: "twitter.com",
    color: "hover:bg-black hover:bg-opacity-5 dark:hover:bg-slate-600 hover:border-gray-300 dark:hover:border-gray-600",
    icon: "🐦",
  },
  {
    name: "Vimeo",
    domain: "vimeo.com",
    color: "hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-200 dark:hover:border-blue-800",
    icon: "🎬",
  },
];

interface PlatformGridProps {
  onPlatformSelect?: (platform: string) => void;
}

export function PlatformGrid({ onPlatformSelect }: PlatformGridProps) {
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);

  const handlePlatformClick = (platformName: string) => {
    setSelectedPlatform(platformName);
    onPlatformSelect?.(platformName);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
      {platforms.map((platform) => (
        <Card
          key={platform.name}
          className={`cursor-pointer transition-all duration-200 border-2 ${
            selectedPlatform === platform.name
              ? "border-primary ring-2 ring-primary ring-opacity-20"
              : "border-transparent hover:shadow-md platform-card-hover"
          } ${platform.color}`}
          onClick={() => handlePlatformClick(platform.name)}
        >
          <CardContent className="p-6 text-center">
            <div className="text-3xl mb-3">{platform.icon}</div>
            <p className="text-sm font-medium text-gray-900 dark:text-white">
              {platform.name}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
