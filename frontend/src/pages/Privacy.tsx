export default function PrivacyPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Privacy Policy — Sadhan</h1>
        <p className="text-sm text-muted-foreground mb-12">Last updated: September 1, 2026</p>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">1. Introduction</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Sadhan (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) respects your privacy and is committed to protecting your personal data in compliance with the <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong> of India.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              <strong>DPO Contact:</strong> <a href="mailto:dpo@sadhan.dev" className="text-accent hover:underline">dpo@sadhan.dev</a><br />
              <strong>Response SLA:</strong> 72 hours acknowledgment, 90 days resolution
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">2. Information We Collect</h2>

            <div className="overflow-x-auto mb-4">
              <table className="w-full text-sm text-muted-foreground">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Data Points</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Purpose</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Legal Basis</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Identity</td>
                    <td className="py-3 px-4">Name, email, phone, profile photo</td>
                    <td className="py-3 px-4">Account creation, communication</td>
                    <td className="py-3 px-4">Consent, Contract</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Professional</td>
                    <td className="py-3 px-4">Resume, skills, experience, career preferences</td>
                    <td className="py-3 px-4">Job matching, skill analysis</td>
                    <td className="py-3 px-4">Consent</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Technical</td>
                    <td className="py-3 px-4">IP address, browser type, device info</td>
                    <td className="py-3 px-4">Security, analytics</td>
                    <td className="py-3 px-4">Legitimate interest</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">AI Content</td>
                    <td className="py-3 px-4">Cover letters, tailored resumes, job matches</td>
                    <td className="py-3 px-4">Service delivery</td>
                    <td className="py-3 px-4">Consent</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Enrichment</td>
                    <td className="py-3 px-4">GitHub profile data</td>
                    <td className="py-3 px-4">Profile enrichment</td>
                    <td className="py-3 px-4">Consent</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Settings</td>
                    <td className="py-3 px-4">AI provider preferences, encrypted API keys</td>
                    <td className="py-3 px-4">Service configuration</td>
                    <td className="py-3 px-4">Consent</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">3. Consent Management</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              We obtain your explicit, informed consent before processing your personal data for each feature. You can manage your preferences in <strong>Settings → Privacy &amp; Consent</strong>.
            </p>
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-sm text-muted-foreground">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Feature</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Purpose</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Default</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">AI Processing</td>
                    <td className="py-3 px-4">Analyze your profile, resume, and job preferences for matching and document generation</td>
                    <td className="py-3 px-4">Off</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Profile Enrichment</td>
                    <td className="py-3 px-4">Fetch data from GitHub to enrich your profile</td>
                    <td className="py-3 px-4">Off</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Email Updates</td>
                    <td className="py-3 px-4">Job alerts, application updates, product announcements</td>
                    <td className="py-3 px-4">Off</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Usage Analytics</td>
                    <td className="py-3 px-4">Anonymous usage data for improvement</td>
                    <td className="py-3 px-4">Off</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              You may grant or withdraw consent at any time. Withdrawal does not affect the lawfulness of processing before withdrawal. Processing stops within 24 hours of withdrawal.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">4. Data Localization</h2>
            <p className="text-muted-foreground leading-relaxed">
              Your personal data is stored in <strong>India</strong> (Supabase Mumbai region, ap-south-1). No personal data leaves Indian jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">5. Third-Party Services</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">We use the following third-party services:</p>
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-sm text-muted-foreground">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Service</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Purpose</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Data Shared</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Location</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Supabase</td>
                    <td className="py-3 px-4">Database, authentication, storage</td>
                    <td className="py-3 px-4">All data</td>
                    <td className="py-3 px-4">Mumbai, India</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Cloudflare</td>
                    <td className="py-3 px-4">CDN, DNS, DDoS protection</td>
                    <td className="py-3 px-4">IP address, request metadata</td>
                    <td className="py-3 px-4">Global</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">OpenRouter / Groq / Gemini</td>
                    <td className="py-3 px-4">AI model inference (with consent)</td>
                    <td className="py-3 px-4">Resume text, job descriptions</td>
                    <td className="py-3 px-4">US (opt-in)</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">GitHub API</td>
                    <td className="py-3 px-4">Profile enrichment (with consent)</td>
                    <td className="py-3 px-4">Public profile data</td>
                    <td className="py-3 px-4">US (opt-in)</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-muted-foreground leading-relaxed">We do not sell your personal data.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">6. Data Retention</h2>
            <div className="overflow-x-auto mb-4">
              <table className="w-full text-sm text-muted-foreground">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Data</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Retention</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Rationale</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Account data</td>
                    <td className="py-3 px-4">Until deletion + 90 days</td>
                    <td className="py-3 px-4">Legal obligation</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Consent records</td>
                    <td className="py-3 px-4">3 years after revocation</td>
                    <td className="py-3 px-4">Regulatory audit</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">AI-generated content</td>
                    <td className="py-3 px-4">30 days</td>
                    <td className="py-3 px-4">Service optimization</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">IP logs</td>
                    <td className="py-3 px-4">90 days, then anonymized</td>
                    <td className="py-3 px-4">Security</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">7. Your Rights (DPDP Act 2023)</h2>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">Right to Access</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">Request a copy of all personal data we hold. We respond within 30 days.</p>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">Right to Correction</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">Request correction of inaccurate or incomplete data. We respond within 15 days.</p>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">Right to Erasure</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">Request deletion of your data. Process: initiate in <strong>Settings → Delete Account</strong> → 48h cooling period → permanent deletion. Optional data export before deletion.</p>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">Right to Grievance</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">File a complaint with our DPO at <a href="mailto:dpo@sadhan.dev" className="text-accent hover:underline">dpo@sadhan.dev</a>. Escalate to the <a href="https://www.dpbi.gov.in" className="text-accent hover:underline" target="_blank" rel="noopener noreferrer">Data Protection Board of India</a> if unsatisfied.</p>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">Right to Withdraw Consent</h3>
            <p className="text-muted-foreground leading-relaxed">Withdraw consent for any feature in <strong>Settings → Privacy &amp; Consent</strong>. Processing stops within 24 hours.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">8. Data Security</h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>AES-256-GCM encryption for API keys at rest</li>
              <li>TLS 1.3 for all data in transit</li>
              <li>Row-Level Security (RLS) per user in database</li>
              <li>PKCE-based OAuth authentication</li>
              <li>Audit logging of all PII access</li>
              <li>Content Security Policy headers enforced</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">9. Breach Notification</h2>
            <p className="text-muted-foreground leading-relaxed">
              If a data breach affects your personal data, we will notify you and the <a href="https://www.dpbi.gov.in" className="text-accent hover:underline" target="_blank" rel="noopener noreferrer">Data Protection Board of India</a> within 72 hours.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">10. Cookies</h2>
            <p className="text-muted-foreground leading-relaxed">We use essential cookies for authentication and session management. We do not use tracking cookies or third-party analytics cookies.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">11. Children&apos;s Privacy</h2>
            <p className="text-muted-foreground leading-relaxed">The Service is not intended for users under 18. We do not knowingly collect data from children.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">12. Changes to This Policy</h2>
            <p className="text-muted-foreground leading-relaxed">We may update this policy. Material changes will be communicated via email or in-app notification.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">13. Contact</h2>
            <p className="text-muted-foreground leading-relaxed">
              <strong>Grievance Officer / DPO:</strong> <a href="mailto:dpo@sadhan.dev" className="text-accent hover:underline">dpo@sadhan.dev</a><br />
              <strong>Breach reporting:</strong> <a href="mailto:security@sadhan.dev" className="text-accent hover:underline">security@sadhan.dev</a><br />
              <strong>Response SLA:</strong> 72 hours
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
