export default function GuidePage() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-foreground tracking-tight mb-6">Unnati — User Guide</h1>

        <p className="text-lg text-muted-foreground leading-relaxed mb-10">
          Unnati is an AI-powered job search assistant that automates the tedious parts of job hunting while keeping you in control. It searches multiple job portals based on your preferences, tailors your resume and cover letter for each application, and presents everything for your approval before applying.
        </p>

        <hr className="border-border mb-10" />

        <div className="space-y-10">
          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">Getting Started</h2>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">Accessing the Platform</h3>
            <ol className="list-decimal pl-5 space-y-2 text-muted-foreground leading-relaxed mb-6">
              <li>Open your web browser and go to the Unnati URL provided by your administrator.</li>
              <li>Click <strong className="text-foreground">Register</strong> and create an account with your email and password.</li>
              <li>After registration, log in to access your dashboard.</li>
              <li>Complete your profile with your skills, experience, and job preferences.</li>
            </ol>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">Browser Requirements</h3>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>Chrome, Firefox, Edge, or Safari (latest version).</li>
              <li>Internet connection required.</li>
            </ul>
          </section>

          <hr className="border-border" />

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">Key Features</h2>
            <ul className="list-disc pl-5 space-y-3 text-muted-foreground leading-relaxed">
              <li><strong className="text-foreground">Auto Job Search</strong> — Unnati automatically searches multiple job portals (LinkedIn, Indeed, Naukri, Glassdoor, Foundit) based on your saved preferences. No more manual scrolling through listings.</li>
              <li><strong className="text-foreground">Smart Resume Tailoring</strong> — AI analyzes each job description and tailors your resume to highlight the most relevant experience and skills for that specific role.</li>
              <li><strong className="text-foreground">AI Cover Letters</strong> — Generate personalized cover letters for each application, customized to the company and role.</li>
              <li><strong className="text-foreground">Approval Workflow</strong> — You review every application before it goes out. Nothing is submitted without your explicit approval.</li>
              <li><strong className="text-foreground">Multi-Portal Coverage</strong> — One platform covers 5 major job portals. Your preferences are applied across all of them.</li>
              <li><strong className="text-foreground">Application Tracking</strong> — Track all your applications in one place: status, responses, interviews scheduled, and outcomes.</li>
            </ul>
          </section>

          <hr className="border-border" />

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">Common Tasks</h2>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">1. Set Up Your Job Preferences</h3>
            <ol className="list-decimal pl-5 space-y-2 text-muted-foreground leading-relaxed mb-6">
              <li>Log in and go to <strong className="text-foreground">Dashboard</strong>.</li>
              <li>Click <strong className="text-foreground">Edit Preferences</strong> or open the settings section.</li>
              <li>Enter your:
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>Desired job titles and roles</li>
                  <li>Preferred locations (city, remote, hybrid)</li>
                  <li>Expected salary range</li>
                  <li>Industry preferences</li>
                  <li>Keywords to include or exclude</li>
                </ul>
              </li>
              <li>Save your preferences. Unnati will use these to filter job listings from all portals.</li>
            </ol>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">2. Upload &amp; Configure Your Resume</h3>
            <ol className="list-decimal pl-5 space-y-2 text-muted-foreground leading-relaxed mb-6">
              <li>Go to <strong className="text-foreground">Profile</strong> or <strong className="text-foreground">Settings</strong> from the navigation.</li>
              <li>Click <strong className="text-foreground">Upload Resume</strong> and select your current resume file (PDF or DOCX).</li>
              <li>After upload, review the parsed information — your skills, work history, education, and certifications.</li>
              <li>Edit any fields that need correction.</li>
              <li>Toggle <strong className="text-foreground">Auto-Tailor</strong> to allow Unnati to customize your resume per application. You can review changes before they are saved.</li>
            </ol>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">3. Review &amp; Approve Applications</h3>
            <ol className="list-decimal pl-5 space-y-2 text-muted-foreground leading-relaxed mb-6">
              <li>Go to <strong className="text-foreground">Jobs</strong> to see jobs found by the automated scan.</li>
              <li>Each listing shows the match score, key requirements, and the tailored resume/cover letter preview.</li>
              <li>Click on a job to see the full details and the AI-generated application materials.</li>
              <li>Click <strong className="text-foreground">Approve</strong> to authorize Unnati to submit the application on your behalf.</li>
              <li>Click <strong className="text-foreground">Reject</strong> or <strong className="text-foreground">Skip</strong> to pass on that opportunity.</li>
              <li>Approved applications move to the <strong className="text-foreground">Applications</strong> page for tracking.</li>
            </ol>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">4. Track Your Applications</h3>
            <ol className="list-decimal pl-5 space-y-2 text-muted-foreground leading-relaxed mb-6">
              <li>Go to <strong className="text-foreground">Applications</strong> from the navigation menu.</li>
              <li>View all submitted applications in a table with columns:
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>Company and Role</li>
                  <li>Portal (LinkedIn, Naukri, etc.)</li>
                  <li>Date Applied</li>
                  <li>Status (Applied, Interviewing, Rejected, Offer)</li>
                </ul>
              </li>
              <li>Click on any application to view details, including the exact resume and cover letter submitted.</li>
              <li>Update the status manually when you hear back (e.g., move to <strong className="text-foreground">Interviewing</strong>).</li>
            </ol>

            <h3 className="text-lg font-semibold text-foreground tracking-tight mb-2">5. View Your Dashboard</h3>
            <ol className="list-decimal pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>The <strong className="text-foreground">Dashboard</strong> is your default page after login.</li>
              <li>It shows:
                <ul className="list-disc pl-5 mt-2 space-y-1">
                  <li>Total jobs scanned this week</li>
                  <li>Applications submitted, pending review, and rejected</li>
                  <li>Interview invitations received</li>
                  <li>Recent activity feed</li>
                </ul>
              </li>
              <li>From the dashboard, you can quickly submit a new application or adjust preferences.</li>
            </ol>
          </section>

          <hr className="border-border" />

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">Navigation</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-muted-foreground">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Page</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4 font-semibold text-foreground">Dashboard</td>
                    <td className="py-3 px-4">Overview of your job search activity. Submit new applications from here.</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4 font-semibold text-foreground">Jobs</td>
                    <td className="py-3 px-4">Review jobs found by the automated scan. Approve or reject applications.</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4 font-semibold text-foreground">Applications</td>
                    <td className="py-3 px-4">Track all ongoing and past applications with status updates.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <hr className="border-border" />

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">Troubleshooting</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-muted-foreground">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Issue</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Likely Cause</th>
                    <th className="text-left py-3 px-4 font-semibold text-foreground">Solution</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">No jobs found</td>
                    <td className="py-3 px-4">Preferences too narrow</td>
                    <td className="py-3 px-4">Broaden your location, salary, or role preferences.</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Resume not parsing correctly</td>
                    <td className="py-3 px-4">Unsupported format</td>
                    <td className="py-3 px-4">Upload a PDF or DOCX file. Ensure it is not scanned/image-only.</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">AI tailoring looks wrong</td>
                    <td className="py-3 px-4">Resume data may be incomplete</td>
                    <td className="py-3 px-4">Review your profile and fill in missing skills or experience.</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Application stuck in &quot;Pending&quot;</td>
                    <td className="py-3 px-4">Approval required</td>
                    <td className="py-3 px-4">Go to <strong className="text-foreground">Jobs</strong> and approve or reject the pending application.</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Login not working</td>
                    <td className="py-3 px-4">Wrong email/password</td>
                    <td className="py-3 px-4">Use the <strong className="text-foreground">Forgot Password</strong> link to reset.</td>
                  </tr>
                  <tr className="border-b border-border">
                    <td className="py-3 px-4">Cover letter seems generic</td>
                    <td className="py-3 px-4">Not enough context</td>
                    <td className="py-3 px-4">Add more details about your experience and achievements in your profile.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <hr className="border-border" />

          <section>
            <h2 className="text-xl font-bold text-foreground tracking-tight mb-4">Support</h2>
            <ul className="list-disc pl-5 space-y-2 text-muted-foreground leading-relaxed">
              <li>For account issues or password resets, use the in-app options on the login page.</li>
              <li>For feature requests or feedback, contact the platform administrator.</li>
              <li>If the AI features are not working, ensure the platform has the required API key configured (contact your administrator).</li>
              <li>For urgent technical issues, reach out through the project&apos;s support channel.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
