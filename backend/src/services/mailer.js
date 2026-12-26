import nodemailer from "nodemailer";
import { config } from "../config.js";

/** "Ism <email@domen>" ko'rinishidagi manzilni ajratadi. */
function parseFrom(value) {
  const raw = String(value || "").trim();
  const match = raw.match(/^(.*)<([^>]+)>\s*$/);
  if (match) {
    return { name: match[1].trim().replace(/^"|"$/g, "") || "IshBor", email: match[2].trim() };
  }
  return { name: "IshBor", email: raw };
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Qaysi email provayderi ishlatilishini aniqlaydi:
 * resend -> brevo -> smtp (Gmail ham shu orqali) -> console (test/dev rejimi).
 */
export function getEmailProvider() {
  const explicit = config.emailProvider;

  if (explicit === "console") return "console";
  if (explicit === "resend") return config.resendApiKey ? "resend" : "console";
  if (explicit === "brevo") return config.brevoApiKey ? "brevo" : "console";
  if (explicit === "smtp") return config.smtp.host ? "smtp" : "console";

  if (config.resendApiKey) return "resend";
  if (config.brevoApiKey) return "brevo";
  if (config.smtp.host && config.smtp.user) return "smtp";
  return "console";
}

export function buildResetEmail({ name, code, expiresMinutes }) {
  const safeName = escapeHtml(name || "foydalanuvchi");
  const subject = "IshBor — parolni tiklash kodi";

  const text = [
    `Assalomu alaykum, ${name || "foydalanuvchi"}!`,
    "",
    "IshBor saytida parolingizni tiklash uchun so'rov yubordingiz.",
    `Tasdiqlash kodi: ${code}`,
    "",
    `Kod ${expiresMinutes} daqiqa davomida amal qiladi.`,
    "Agar siz bu so'rovni yubormagan bo'lsangiz, bu xatni e'tiborsiz qoldiring — parolingiz o'zgarmaydi.",
    "",
    "Hurmat bilan,",
    "IshBor jamoasi",
  ].join("\n");

  const html = `
  <div style="margin:0;padding:24px;background:#f4f6fb;font-family:Arial,Helvetica,sans-serif;color:#17233d;">
    <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:16px;padding:32px;border:1px solid #e6eaf3;">
      <div style="font-size:22px;font-weight:800;color:#2f54eb;margin-bottom:20px;">Ish<span style="color:#17233d;">Bor</span></div>
      <p style="font-size:16px;line-height:1.6;margin:0 0 12px;">Assalomu alaykum, <strong>${safeName}</strong>!</p>
      <p style="font-size:15px;line-height:1.6;margin:0 0 20px;color:#475569;">
        Saytda parolingizni tiklash uchun so'rov yubordingiz. Quyidagi kodni kiriting:
      </p>
      <div style="text-align:center;margin:24px 0;">
        <span style="display:inline-block;font-size:34px;font-weight:800;letter-spacing:10px;color:#17233d;background:#eef2ff;border:1px dashed #b9c6ff;border-radius:12px;padding:14px 22px 14px 32px;">${escapeHtml(code)}</span>
      </div>
      <p style="font-size:14px;line-height:1.6;margin:0 0 8px;color:#475569;">
        Kod <strong>${expiresMinutes} daqiqa</strong> davomida amal qiladi. Uni hech kimga bermang.
      </p>
      <p style="font-size:13px;line-height:1.6;margin:0;color:#7b879c;">
        Agar siz bu so'rovni yubormagan bo'lsangiz, bu xatni e'tiborsiz qoldiring — parolingiz o'zgarmaydi.
      </p>
      <hr style="border:none;border-top:1px solid #e6eaf3;margin:24px 0;" />
      <p style="font-size:12px;color:#94a0b5;margin:0;">IshBor — ishonchli ish topish platformasi</p>
    </div>
  </div>`;

  return { subject, html, text };
}

async function sendWithResend({ to, subject, html, text }) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: config.mailFrom, to: [to], subject, html, text }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Resend xatosi (${response.status}): ${detail.slice(0, 300)}`);
  }
}

async function sendWithBrevo({ to, subject, html, text }) {
  const from = parseFrom(config.mailFrom);
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": config.brevoApiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: from.name, email: from.email },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Brevo xatosi (${response.status}): ${detail.slice(0, 300)}`);
  }
}

async function sendWithSmtp({ to, subject, html, text }) {
  const { host, port, secure, user, pass } = config.smtp;
  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user ? { user, pass } : undefined,
    connectionTimeout: 12000,
    greetingTimeout: 12000,
    socketTimeout: 20000,
  });

  let from = config.mailFrom;
  // Gmail SMTP ishlatilganda jo'nab ketuvchi manzil Gmail hisobi bilan bir xil bo'lishi kerak.
  if (config.mailFrom.includes("onboarding@resend.dev") && user) {
    from = `IshBor <${user}>`;
  }

  await transport.sendMail({ from, to, subject, html, text });
}

/**
 * Parolni tiklash kodini yuboradi.
 * @returns {Promise<{ delivered: boolean, provider: string }>}
 */
export async function sendPasswordResetEmail({ to, name, code, expiresMinutes }) {
  const provider = getEmailProvider();
  const email = buildResetEmail({ name, code, expiresMinutes });

  if (provider === "console") {
    console.log(
      `[mail:console] ${to} uchun parolni tiklash kodi: ${code} (${expiresMinutes} daqiqa amal qiladi)`
    );
    return { delivered: false, provider };
  }

  if (provider === "resend") {
    await sendWithResend({ to, ...email });
    return { delivered: true, provider };
  }

  if (provider === "brevo") {
    await sendWithBrevo({ to, ...email });
    return { delivered: true, provider };
  }

  if (provider === "smtp") {
    await sendWithSmtp({ to, ...email });
    return { delivered: true, provider };
  }

  return { delivered: false, provider: "console" };
}
