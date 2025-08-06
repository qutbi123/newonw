import { Link, useLocation } from "wouter";
import { Moon, Sun, Download, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "./theme-provider";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, setTheme } = useTheme();
  const [location] = useLocation();

  const navigation = [
    { name: "Home", href: "/" },
    { name: "FAQ", href: "/faq" },
    { name: "Terms", href: "/terms" },
    { name: "Privacy", href: "/privacy" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900">
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 shadow-sm border-b border-gray-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center cursor-pointer">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-gradient-to-r from-primary to-blue-600 rounded-lg flex items-center justify-center">
                    <Download className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="ml-3">
                  <h1 className="text-xl font-bold gradient-text">
                    QutbiDownloader
                  </h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Universal Media Downloader</p>
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navigation.map((item) => (
                <Link key={item.name} href={item.href}>
                  <span
                    className={`font-medium transition-colors cursor-pointer ${
                      location === item.href
                        ? "text-primary"
                        : "text-gray-600 dark:text-gray-300 hover:text-primary"
                    }`}
                  >
                    {item.name}
                  </span>
                </Link>
              ))}
            </nav>

            {/* Theme Toggle & Mobile Menu */}
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="h-9 w-9 p-0"
              >
                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                <span className="sr-only">Toggle theme</span>
              </Button>

              {/* Mobile menu */}
              <Sheet>
                <SheetTrigger asChild className="md:hidden">
                  <Button variant="ghost" size="sm" className="h-9 w-9 p-0">
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <nav className="flex flex-col space-y-4 mt-8">
                    {navigation.map((item) => (
                      <Link key={item.name} href={item.href}>
                        <span
                          className={`text-lg font-medium transition-colors cursor-pointer ${
                            location === item.href
                              ? "text-primary"
                              : "text-gray-600 dark:text-gray-300 hover:text-primary"
                          }`}
                        >
                          {item.name}
                        </span>
                      </Link>
                    ))}
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main>{children}</main>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-primary to-blue-600 rounded-lg flex items-center justify-center">
                  <Download className="w-5 h-5 text-white" />
                </div>
                <span className="ml-2 text-lg font-bold">QutbiDownloader</span>
              </div>
              <p className="text-gray-400 text-sm">
                The ultimate tool for downloading videos and audio from all your favorite platforms.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                {navigation.map((item) => (
                  <li key={item.name}>
                    <Link href={item.href}>
                      <span className="hover:text-white transition-colors cursor-pointer">
                        {item.name}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Supported Platforms</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>YouTube</li>
                <li>Instagram</li>
                <li>TikTok</li>
                <li>Facebook</li>
                <li>Twitter/X</li>
                <li>Vimeo & More</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>
                  <Link href="/contact">
                    <span className="hover:text-white transition-colors cursor-pointer">Support</span>
                  </Link>
                </li>
                <li>
                  <Link href="/contact">
                    <span className="hover:text-white transition-colors cursor-pointer">Report Issue</span>
                  </Link>
                </li>
                <li>
                  <Link href="/contact">
                    <span className="hover:text-white transition-colors cursor-pointer">Feature Request</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center">
            <p className="text-gray-400 text-sm">
              © 2024 QutbiDownloader. All rights reserved. |{" "}
              <Link href="/privacy">
                <span className="hover:text-white transition-colors cursor-pointer">Privacy</span>
              </Link>{" "}
              |{" "}
              <Link href="/terms">
                <span className="hover:text-white transition-colors cursor-pointer">Terms</span>
              </Link>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
