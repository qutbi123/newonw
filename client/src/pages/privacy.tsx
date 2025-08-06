import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function Privacy() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">Privacy Policy</CardTitle>
            <p className="text-muted-foreground mt-2">
              Last updated: August 6, 2025
            </p>
          </CardHeader>
          <CardContent className="prose dark:prose-invert max-w-none">
            <div className="space-y-8">
              <section>
                <h2 className="text-2xl font-semibold mb-4">1. Information We Collect</h2>
                <p className="text-muted-foreground">
                  QutbiDownloader is designed with privacy in mind. We collect minimal information necessary to provide our service:
                </p>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-4">
                  <li>IP addresses for rate limiting and abuse prevention</li>
                  <li>User agent strings for compatibility purposes</li>
                  <li>Temporary processing data (URLs) that are immediately discarded</li>
                </ul>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">2. What We Don't Collect</h2>
                <p className="text-muted-foreground">
                  We explicitly do not collect or store:
                </p>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-4">
                  <li>Personal identification information</li>
                  <li>URLs you submit for processing</li>
                  <li>Downloaded content or metadata</li>
                  <li>Browsing history or cookies for tracking</li>
                  <li>User accounts or login credentials</li>
                </ul>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">3. How We Use Information</h2>
                <p className="text-muted-foreground">
                  The minimal information we collect is used solely for:
                </p>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-4">
                  <li>Rate limiting to prevent abuse</li>
                  <li>Basic analytics to understand service usage</li>
                  <li>Technical troubleshooting and service improvement</li>
                  <li>Ensuring service availability and performance</li>
                </ul>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">4. Data Retention</h2>
                <p className="text-muted-foreground">
                  We practice data minimization and do not retain personal data:
                </p>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-4">
                  <li>URLs are processed in real-time and immediately discarded</li>
                  <li>Rate limiting data is automatically purged after 24 hours</li>
                  <li>No long-term storage of user-related information</li>
                  <li>Cached media metadata expires after 1 hour</li>
                </ul>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">5. Third-Party Services</h2>
                <p className="text-muted-foreground">
                  Our service may interact with third-party platforms to fetch media information. We do not share your 
                  data with these platforms beyond what is necessary for the technical operation of the service.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">6. Security</h2>
                <p className="text-muted-foreground">
                  We implement appropriate technical and organizational measures to protect your privacy:
                </p>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-4">
                  <li>HTTPS encryption for all communications</li>
                  <li>Regular security updates and monitoring</li>
                  <li>No permanent storage of sensitive data</li>
                  <li>Input sanitization to prevent malicious requests</li>
                </ul>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibond mb-4">7. Your Rights</h2>
                <p className="text-muted-foreground">
                  Since we don't store personal data, traditional data rights (access, deletion, etc.) don't apply. 
                  However, you can:
                </p>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2 mt-4">
                  <li>Use the service without creating an account</li>
                  <li>Clear your browser data at any time</li>
                  <li>Contact us with privacy concerns</li>
                </ul>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">8. Children's Privacy</h2>
                <p className="text-muted-foreground">
                  Our service is not directed to children under 13. We do not knowingly collect personal information 
                  from children under 13. If you believe we have collected such information, please contact us immediately.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">9. International Users</h2>
                <p className="text-muted-foreground">
                  Our service may be accessed from various countries. By using our service, you consent to the processing 
                  of your minimal data as described in this policy, regardless of your location.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">10. Changes to This Policy</h2>
                <p className="text-muted-foreground">
                  We may update this Privacy Policy from time to time. Changes will be posted on this page with an 
                  updated revision date. We encourage you to review this policy periodically.
                </p>
              </section>

              <Separator />

              <section>
                <h2 className="text-2xl font-semibold mb-4">11. Contact Us</h2>
                <p className="text-muted-foreground">
                  If you have any questions about this Privacy Policy or our privacy practices, please contact us 
                  through our Contact page.
                </p>
              </section>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
