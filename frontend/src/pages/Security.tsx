export default function SecurityPage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground tracking-tight mb-2">Security Policy — Sadhan</h1>
        <p className="text-sm text-muted-foreground mb-12">Last updated: September 1, 2026</p>

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">Supported Versions</h2>
            <p className="text-muted-foreground leading-relaxed">Only the latest deployed version of Sadhan receives security updates.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">Reporting a Vulnerability</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">We take security seriously. If you discover a security vulnerability, please report it privately:</p>
            <p className="text-muted-foreground leading-relaxed mb-4">
              <strong>Email:</strong>{" "}
              <a href="mailto:hello@vayalabs.in" className="text-accent hover:underline">hello@vayalabs.in</a>
            </p>
            <p className="text-muted-foreground leading-relaxed mb-6">
              <strong>Do not</strong> file a public GitHub issue or discuss the vulnerability in public forums.
            </p>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-3">What to include:</h3>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed mb-6">
              <li>Description of the vulnerability</li>
              <li>Steps to reproduce</li>
              <li>Affected versions</li>
              <li>Any potential impact</li>
            </ul>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-3">Response timeline:</h3>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li><strong>24 hours:</strong> Acknowledgment of receipt</li>
              <li><strong>7 days:</strong> Initial assessment and remediation plan</li>
              <li><strong>30 days:</strong> Fix deployed (or rationale for extended timeline)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">Security Practices</h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>All traffic encrypted with TLS 1.3</li>
              <li>API keys encrypted at rest with AES-256-GCM</li>
              <li>Authentication with signed server-side sessions and hashed single-use recovery tokens</li>
              <li>Row-Level Security (RLS) enforces data isolation</li>
              <li>Rate limiting on auth and API endpoints</li>
              <li>Regular dependency updates</li>
              <li>Content Security Policy headers enforced</li>
              <li>No hardcoded secrets in client-side code</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-3">Bug Bounty</h2>
            <p className="text-muted-foreground leading-relaxed">We do not currently offer a bug bounty program.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
