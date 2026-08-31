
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
          from: process.env.EMAIL_FROM || "Sadhan <verify@sadhan.app>",
          to: [message.to],
          subject: message.subject,
          text: message.text,
          html: message.html,
        }),
      });
      return res.ok;
    }
    case "console":
    default:
      console.log("[sendEmail:console] to=%s subject=%s", message.to, message.subject);
      console.log(message.text);
      return true;
  }
}