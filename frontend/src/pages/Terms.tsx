import { Link } from "react-router-dom";

export default function TermsPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Terms of Service — Sadhan</h1>
        <p className="text-sm text-muted-foreground mb-12">Last updated: September 1, 2026</p>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">1. Acceptance of Terms</h2>
            <p className="text-muted-foreground leading-relaxed">By accessing or using Sadhan (&quot;the Service&quot;), you agree to be bound by these Terms. If you do not agree, do not use the Service.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">2. Description of Service</h2>
            <p className="text-muted-foreground leading-relaxed">AI-powered resume tailoring and job matching platform.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">3. User Accounts</h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>You must provide accurate information when creating an account</li>
              <li>You are responsible for maintaining the confidentiality of your credentials</li>
              <li>You must notify us immediately of any unauthorized use</li>
              <li>We reserve the right to suspend or terminate accounts for violation of these terms</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">4. Acceptable Use</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">You agree not to:</p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>Use the Service for any unlawful purpose</li>
              <li>Attempt to bypass rate limits, access controls, or security measures</li>
              <li>Interfere with the operation of the Service</li>
              <li>Use automated means (scrapers, bots) without permission</li>
              <li>Upload malicious code or content</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">5. Payments &amp; Subscriptions</h2>
            <p className="text-muted-foreground leading-relaxed">The Service is currently free. Future premium tiers may be introduced.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">6. Data &amp; Privacy</h2>
            <p className="text-muted-foreground leading-relaxed">Your use of the Service is governed by our <Link to="/privacy" className="text-accent hover:underline">Privacy Policy</Link>, which is incorporated by reference.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">7. Intellectual Property</h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>The Service and its content are owned by Sadhan and its licensors</li>
              <li>You retain ownership of any data you submit</li>
              <li>We claim no intellectual property rights over your data</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">8. Limitation of Liability</h2>
            <p className="text-muted-foreground leading-relaxed">The Service is provided &quot;as is&quot; without warranty of any kind. Sadhan shall not be liable for any indirect, incidental, or consequential damages arising from your use of the Service.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">9. Termination</h2>
            <p className="text-muted-foreground leading-relaxed">We may terminate or suspend your access at any time, with or without cause, with or without notice. Upon termination, your right to use the Service immediately ceases.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">10. Changes to Terms</h2>
            <p className="text-muted-foreground leading-relaxed">We reserve the right to modify these terms at any time. We will notify users of material changes via email or in-app notification. Continued use after changes constitutes acceptance.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">11. Governing Law</h2>
            <p className="text-muted-foreground leading-relaxed">These terms shall be governed by the laws of India. Any disputes shall be resolved in the courts of Bengaluru, Karnataka.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">12. Contact</h2>
            <p className="text-muted-foreground leading-relaxed">For questions about these terms: <a href="mailto:sdachary@gmail.com" className="text-accent hover:underline">sdachary@gmail.com</a></p>
          </section>
        </div>
      </div>
    </div>
  );
}
