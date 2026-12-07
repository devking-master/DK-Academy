import "server-only";

type Mail = { to: string; subject: string; text: string };

/**
 * Email transport seam. No provider is configured yet, so this logs to the server
 * console. Swap the body for Resend/Postmark/SES when you pick a provider; the
 * callers don't need to change.
 */
export async function sendMail(mail: Mail) {
  console.info(`\n[mail] to=${mail.to} subject="${mail.subject}"\n${mail.text}\n`);
}
