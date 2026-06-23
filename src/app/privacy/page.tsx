export default function PrivacyPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Privacy Policy — Unnati</h1>
        <p className="text-sm text-muted-foreground mb-12">Last updated: June 3, 2026</p>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">1. Information We Collect</h2>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">1.1 Information You Provide</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">Account details (name, email), resume data, job preferences, and AI-generated content (cover letters, tailored resumes).</p>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">1.2 Information Collected Automatically</h3>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed mb-4">
              <li>Usage data (pages visited, features used, session duration)</li>
              <li>Device and browser information</li>
              <li>IP address and approximate location</li>
            </ul>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">1.3 Payment Information</h3>
            <p className="text-muted-foreground leading-relaxed">We do not process payments directly. Payment processing is handled by N/A (no payments integrated) and we do not store full payment card details.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">2. How We Use Your Information</h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>To provide and maintain the Service</li>
              <li>To process transactions and send related communications</li>
              <li>To improve and personalize the Service</li>
              <li>To communicate with you about updates, security, and support</li>
              <li>To detect and prevent fraud or abuse</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">3. Third-Party Services</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">We use the following third-party services:</p>
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-sm text-muted-foreground">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Service</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Purpose</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Data Shared</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Supabase Inc.</td>
                    <td className="py-3 px-4">Database, authentication, storage</td>
                    <td className="py-3 px-4">Account data, usage data</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Cloudflare Inc.</td>
                    <td className="py-3 px-4">CDN, DNS, DDoS protection</td>
                    <td className="py-3 px-4">IP address, request metadata</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">OpenRouter AI</td>
                    <td className="py-3 px-4">AI model inference</td>
                    <td className="py-3 px-4">Resume text, job descriptions</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Groq Inc.</td>
                    <td className="py-3 px-4">AI model inference</td>
                    <td className="py-3 px-4">Resume text, job descriptions</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Gemini (Google LLC)</td>
                    <td className="py-3 px-4">AI model inference (OpenRouter fallback)</td>
                    <td className="py-3 px-4">Resume text, job descriptions, career analysis prompts</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Workers AI (Cloudflare Inc.)</td>
                    <td className="py-3 px-4">AI model inference (fallback)</td>
                    <td className="py-3 px-4">Resume text, job descriptions</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">OpenAI LLC</td>
                    <td className="py-3 px-4">AI model inference (BYOK)</td>
                    <td className="py-3 px-4">Resume text, job descriptions</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Anthropic PBC (Claude)</td>
                    <td className="py-3 px-4">AI model inference (BYOK)</td>
                    <td className="py-3 px-4">Resume text, job descriptions</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-muted-foreground leading-relaxed">Each third-party service has its own privacy policy governing the use of your data.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">4. Data Storage &amp; Security</h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>Data is stored on Supabase servers (Google Cloud, multi-region)</li>
              <li>We implement encryption in transit (TLS 1.3) and at rest</li>
              <li>Access controls and RLS policies restrict data access</li>
              <li>Backups are performed daily with 7-day retention</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">5. Data Retention</h2>
            <p className="text-muted-foreground leading-relaxed">We retain your data for as long as your account is active. After account deletion, data is purged within 30 days unless required for legal or compliance purposes.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">6. Your Rights (GDPR)</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">If you are in the EEA, you have the right to:</p>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed mb-3">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Delete your data (&quot;right to be forgotten&quot;)</li>
              <li>Restrict or object to processing</li>
              <li>Data portability</li>
              <li>Withdraw consent at any time</li>
            </ul>
            <p className="text-muted-foreground leading-relaxed">To exercise these rights: <a href="mailto:sdachary@gmail.com" className="text-accent hover:underline">sdachary@gmail.com</a></p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">7. Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">We use essential cookies for authentication and session management. We do not use tracking cookies or third-party analytics cookies.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">8. Children&apos;s Privacy</h2>
            <p className="text-muted-foreground leading-relaxed">The Service is not intended for users under 18. We do not knowingly collect data from children.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">9. Changes to This Policy</h2>
            <p className="text-muted-foreground leading-relaxed">We may update this policy. Material changes will be communicated via email or in-app notification.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">10. Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              Unnati<br />
              <a href="mailto:sdachary@gmail.com" className="text-accent hover:underline">sdachary@gmail.com</a>
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
