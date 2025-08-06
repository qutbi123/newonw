import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function Terms() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">Terms of Service</CardTitle>
            <p className="text-muted-foreground mt-2">
              Last updated: August 6, 2025
            </p>
          </CardHeader>
          <CardContent className="prose dark:prose-invert max-w-none">
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4">1. Acceptance of Terms</h2>
                <p className="text-muted-foreground">
                  By accessing and using QutbiDownloader, you accept and agree to be bound by the terms and provision of this agreement. 
                  If you do not agree to abide by the above, please do not use this service.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">2. Service Description</h2>
                <p className="text-muted-foreground">
                  QutbiDownloader is a free web-based service that allows users to download videos and audio content from various 
                  social media platforms and video sharing websites. The service is provided "as is" without any warranties.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">3. User Responsibilities</h2>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                  <li>You are responsible for respecting copyright laws and platform terms of service</li>
                  <li>You may only download content you have permission to download</li>
                  <li>You will not use the service for illegal activities</li>
                  <li>You will not attempt to overload or disrupt the service</li>
                  <li>You will provide accurate information when using the service</li>
                </ul>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">4. Prohibited Uses</h2>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                  <li>Downloading copyrighted content without permission</li>
                  <li>Using the service for commercial purposes without authorization</li>
                  <li>Attempting to reverse engineer or hack the service</li>
                  <li>Distributing downloaded content in violation of applicable laws</li>
                  <li>Using automated tools or bots to access the service</li>
                </ul>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">5. Rate Limits</h2>
                <p className="text-muted-foreground">
                  To ensure fair usage and service availability, we implement rate limiting. Users are limited to 10 requests 
                  per 15-minute window. Excessive usage may result in temporary or permanent access restrictions.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">6. Privacy and Data</h2>
                <p className="text-muted-foreground">
                  We do not store or log the URLs you submit or the content you download. All processing is done in real-time. 
                  For more details, please refer to our Privacy Policy.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">7. Service Availability</h2>
                <p className="text-muted-foreground">
                  We strive to maintain high service availability but do not guarantee 100% uptime. The service may be 
                  temporarily unavailable due to maintenance, technical issues, or other factors beyond our control.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">8. Limitation of Liability</h2>
                <p className="text-muted-foreground">
                  QutbiDownloader and its operators shall not be liable for any direct, indirect, incidental, special, 
                  consequential, or punitive damages resulting from your use of the service.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">9. Changes to Terms</h2>
                <p className="text-muted-foreground">
                  We reserve the right to modify these terms at any time. Changes will be effective immediately upon posting. 
                  Your continued use of the service constitutes acceptance of any changes.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">10. Contact Information</h2>
                <p className="text-muted-foreground">
                  If you have any questions about these Terms of Service, please contact us through our Contact page.
                </p>
              </section>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
