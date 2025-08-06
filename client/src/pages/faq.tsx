import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function FAQ() {
  const faqs = [
    {
      question: "What platforms are supported?",
      answer: "QutbiDownloader supports all major platforms including YouTube, Instagram, TikTok, Facebook, Twitter/X, Vimeo, Dailymotion, and many more. We're constantly adding support for new platforms."
    },
    {
      question: "Is it really free to use?",
      answer: "Yes! QutbiDownloader is completely free to use. There are no hidden fees, subscription costs, or download limits. We believe in providing free access to media downloading tools."
    },
    {
      question: "What video qualities are available?",
      answer: "We support multiple video qualities ranging from 144p to 4K (2160p) when available from the source. The available qualities depend on what the original platform offers."
    },
    {
      question: "Can I download only the audio?",
      answer: "Absolutely! You can download audio-only files in various qualities including 128kbps, 256kbps, and 320kbps in MP3 format."
    },
    {
      question: "Do you store my data?",
      answer: "No, we do not store any of your personal data or the URLs you submit. All processing is done in real-time and no information is saved on our servers."
    },
    {
      question: "Why is my download failing?",
      answer: "Downloads can fail for several reasons: invalid URL, private/restricted content, network issues, or unsupported platform. Make sure the URL is correct and the content is publicly accessible."
    },
    {
      question: "Are there any download limits?",
      answer: "We implement rate limiting to ensure fair usage and server stability. You can make up to 10 requests per 15-minute window per IP address."
    },
    {
      question: "Is it legal to download videos?",
      answer: "Downloading videos depends on the platform's terms of service and copyright laws in your jurisdiction. Please respect copyright and only download content you have permission to download."
    },
    {
      question: "Do you support playlists?",
      answer: "Currently, we process individual videos only. Playlist support may be added in future updates. For now, please submit individual video URLs."
    },
    {
      question: "What browsers are supported?",
      answer: "QutbiDownloader works on all modern browsers including Chrome, Firefox, Safari, and Edge. We recommend using the latest version of your preferred browser for the best experience."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">Frequently Asked Questions</CardTitle>
            <p className="text-muted-foreground mt-2">
              Find answers to common questions about QutbiDownloader
            </p>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="border rounded-lg px-4">
                  <AccordionTrigger className="text-left font-medium">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
