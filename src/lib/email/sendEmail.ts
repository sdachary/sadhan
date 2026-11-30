
export interface EmailMessage {
  to: string;
  subject: string;
  text: string;
  html?: string;
}

export async function sendEmail(message: EmailMessage): Promise<boolean> {
  const provider = process.env.EMAIL_PROVIDER || "console";

  switch (provider) {
    case "resend": {
      const apiKey = process.env.RESEND_API_KEY;
      if (!apiKey) {
        console.error("[sendEmail] RESEND_API_KEY not set");
        return false;
      }
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "Sadhan <noreply@vayalabs.in>",
          to: [message.to],
          subject: message.subject,
          text: message.text,
          html: message.html,
        }),
      });
      if (!res.ok) {
        console.error("[sendEmail] resend rejected", res.status, await res.text());
      }
      return res.ok;
    }
    case "console":
    default:
      // No provider configured. Never pretend success in production — callers
      // only surface errors when this returns false (see email/verification.ts).
      if (process.env.NODE_ENV === "production") {
        console.error("[sendEmail] EMAIL_PROVIDER not configured, dropping email to", message.to);
        return false;
      }
      console.log("[sendEmail] console provider", message.to, message.subject);
      return true;
  }
}