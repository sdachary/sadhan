import { deleteLocalToken, issueLocalToken } from '@/lib/auth/auth-local';
import { sendEmail } from '@/lib/email/sendEmail';

const APP_ORIGIN = process.env.SADHAN_APP_URL?.replace(/\/+$/, '') || 'https://sadhan.vayalabs.in';

export async function issueVerification(user: { id: string; email: string }): Promise<{ ok: boolean; error?: string }> {
  let token: string;
  try {
    token = await issueLocalToken('verify', user);
  } catch (error: any) {
    return { ok: false, error: error?.message || "Failed to create verification token" };
  }

  const link = `${APP_ORIGIN}/verify-email?token=${encodeURIComponent(token)}`;
  const sent = await sendEmail({
    to: user.email,
    subject: "Verify your email — Sadhan",
    text: `Hi,\n\nPlease confirm your email by opening this link:\n${link}\n\nThis link expires in 24 hours. If you didn't create a Sadhan account, you can ignore this email.\n`,
    html: `<p>Hi,</p><p>Please confirm your email by clicking below:</p><p><a href="${link}">Verify email</a></p><p>This link expires in 24 hours. If you didn't create a Sadhan account, you can ignore this email.</p>`,
  });

  if (!sent) {
    await deleteLocalToken('verify', token).catch(() => {});
    return { ok: false, error: "Failed to send verification email" };
  }
  return { ok: true };
}
