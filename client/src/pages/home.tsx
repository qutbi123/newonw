import { PlatformGrid } from "@/components/platform-grid";
import { DownloadInterface } from "@/components/download-interface";
import { Card, CardContent } from "@/components/ui/card";
import { Zap, Shield, Heart } from "lucide-react";

export default function Home() {
  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 pt-16 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white mb-6">
              Download Videos & Audio from{" "}
              <span className="gradient-text">Any Platform</span>
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-12 max-w-3xl mx-auto">
              Fast, free, and secure way to download content from YouTube, Instagram, TikTok, Facebook, Twitter, and more. 
              Choose your preferred quality and format.
            </p>
          </div>
        </div>
      </section>

      {/* Supported Platforms */}
      <section className="bg-white dark:bg-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Supported Platforms</h2>
            <p className="text-gray-600 dark:text-gray-300">Download from all major social media and video platforms</p>
          </div>
          
          <PlatformGrid />
        </div>
      </section>

      {/* Download Interface */}
      <section className="bg-gray-50 dark:bg-slate-900 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <DownloadInterface />
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white dark:bg-slate-800 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Why Choose QutbiDownloader?</h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Fast, secure, and reliable - everything you need for downloading media content
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Zap className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Lightning Fast</h3>
                <p className="text-gray-600 dark:text-gray-300">Download videos and audio files at maximum speed with our optimized servers.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-4">100% Secure</h3>
                <p className="text-gray-600 dark:text-gray-300">Your privacy is protected. No data collection, no tracking, completely secure downloads.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Heart className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-4">Completely Free</h3>
                <p className="text-gray-600 dark:text-gray-300">No subscription fees, no hidden costs. Download unlimited content for free.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
