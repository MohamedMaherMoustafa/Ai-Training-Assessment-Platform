const express = require("express");
const nodemailer = require("nodemailer");

const router = express.Router();

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function resolveSmtpConfig() {
  const host = process.env.SMTP_HOST || (process.env.GMAIL_USER ? "smtp.gmail.com" : "");
  const user = process.env.SMTP_USER || process.env.GMAIL_USER || "";
  const pass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "";
  const port = Number(process.env.SMTP_PORT || (host === "smtp.gmail.com" ? 465 : 587));
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;
  const from =
    process.env.SMTP_FROM ||
    (user ? `"Athar Educational Platform" <${user}>` : '"Athar Educational Platform" <noreply@athar.edu>');

  const isConfigured = Boolean(host && user && pass);
  return { host, port, secure, user, pass, from, isConfigured };
}

/**
 * Generates a responsive, email-client-compatible HTML email for password resets.
 */
function buildPasswordResetEmailHtml({
  recipientName = "",
  email = "",
  resetLink = "",
  lang = "en",
  expiresMinutes = 60,
}) {
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const align = isAr ? "right" : "left";
  const safeName = escapeHtml(recipientName || (isAr ? "عزيزي المتعلم" : "Learner"));
  const safeEmail = escapeHtml(email);
  const safeLink = escapeHtml(resetLink || "#");

  const brandTitle = isAr ? "منصة أثر التعليمية" : "Athar Educational Platform";
  const brandSub = isAr ? "تعلّم .. تطوّر .. حقّق أهدافك" : "Learn .. Develop .. Achieve Your Goals";
  const heading = isAr ? "إعادة تعيين كلمة المرور" : "Reset Your Password";
  const greeting = isAr ? `مرحباً ${safeName}،` : `Hello ${safeName},`;
  const intro = isAr
    ? `تلقّينا طلباً لإعادة تعيين كلمة المرور لحسابك المسجّل بالبريد الإلكتروني <strong>${safeEmail}</strong> في منصة أثر التعليمية.`
    : `We received a request to reset the password for your Athar Educational Platform account registered with <strong>${safeEmail}</strong>.`;
  const instruction = isAr
    ? "اضغط على الزر التالي لإنشاء كلمة مرور جديدة والعودة مباشرةً إلى مساحة التعلّم الخاصة بك:"
    : "Click the button below to choose a new password and regain access to your learning workspace:";
  const ctaText = isAr ? "تعيين كلمة مرور جديدة" : "Reset My Password";
  const expiryText = isAr
    ? `هذا الرابط صالح للاستخدام لمرة واحدة فقط وينتهي تلقائياً خلال ${expiresMinutes} دقيقة لأمان حسابك.`
    : `For your security, this single-use link will expire automatically in ${expiresMinutes} minutes.`;
  const fallbackLabel = isAr
    ? "إذا لم يعمل الزر أعلاه، انسخ الرابط التالي والصقه في متصفحك:"
    : "If the button above doesn't work, copy and paste this URL into your browser:";
  const ignoreNotice = isAr
    ? "إذا لم تطلب إعادة تعيين كلمة المرور، يمكنك تجاهل هذه الرسالة بأمان — ستبقى كلمة مرورك الحالية دون أي تغيير."
    : "If you did not request a password reset, you can safely ignore this email — your current password will remain unchanged.";
  const footerNote = isAr
    ? "© 2026 منصة أثر التعليمية • رسالة أمان تلقائية"
    : "© 2026 Athar Educational Platform • Automated Security Notification";

  return `<!DOCTYPE html>
<html lang="${isAr ? "ar" : "en"}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)} - ${escapeHtml(brandTitle)}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b1522;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:linear-gradient(135deg,#07131d 0%,#0f293a 100%);padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <!-- Top Brand Header -->
          <tr>
            <td style="background:linear-gradient(120deg,#0f172a 0%,#0f3d4c 55%,#0d9488 100%);padding:32px 32px 28px;text-align:center;">
              <div style="display:inline-block;padding:8px 16px;border-radius:999px;background-color:rgba(255,255,255,0.12);border:1px solid rgba(94,234,212,0.35);color:#99f6e4;font-size:12px;font-weight:700;letter-spacing:0.5px;margin-bottom:12px;">
                ${escapeHtml(brandTitle)}
              </div>
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:800;line-height:1.3;">
                ${escapeHtml(heading)}
              </h1>
              <p style="margin:8px 0 0;color:#cbd5e1;font-size:13px;">
                ${escapeHtml(brandSub)}
              </p>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:32px;text-align:${align};direction:${dir};">
              <p style="margin:0 0 14px;font-size:16px;font-weight:700;color:#0f172a;">
                ${greeting}
              </p>
              <p style="margin:0 0 14px;font-size:14px;line-height:1.7;color:#334155;">
                ${intro}
              </p>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.7;color:#334155;">
                ${instruction}
              </p>

              <!-- Primary CTA -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="padding:6px 0 24px;">
                    <a href="${safeLink}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:linear-gradient(90deg,#0d9488 0%,#0284c7 100%);color:#ffffff;text-decoration:none;font-size:15px;font-weight:800;padding:14px 34px;border-radius:12px;box-shadow:0 8px 22px rgba(13,148,136,0.32);">
                      ${escapeHtml(ctaText)}
                    </a>
                  </td>
                </tr>
              </table>

              <!-- Security Expiry Notice -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#f0fdfa;border:1px solid #99f6e4;border-radius:12px;margin-bottom:20px;">
                <tr>
                  <td style="padding:14px 16px;font-size:12.5px;line-height:1.6;color:#115e59;text-align:${align};">
                    <strong>⏱ ${isAr ? "ملاحظة أمنية:" : "Security Note:"}</strong> ${escapeHtml(expiryText)}
                  </td>
                </tr>
              </table>

              <!-- Fallback URL -->
              <p style="margin:0 0 6px;font-size:12px;color:#64748b;">
                ${escapeHtml(fallbackLabel)}
              </p>
              <p style="margin:0 0 22px;font-size:11.5px;word-break:break-all;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:10px 12px;color:#0284c7;">
                <a href="${safeLink}" target="_blank" rel="noopener noreferrer" style="color:#0284c7;text-decoration:underline;">${safeLink}</a>
              </p>

              <hr style="border:none;border-top:1px solid #e2e8f0;margin:0 0 18px;" />

              <p style="margin:0;font-size:12.5px;line-height:1.6;color:#64748b;">
                ${escapeHtml(ignoreNotice)}
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f8fafc;padding:18px 32px;text-align:center;border-top:1px solid #e2e8f0;">
              <p style="margin:0;font-size:11.5px;color:#64748b;">
                ${escapeHtml(footerNote)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

/**
 * Generates a confirmation HTML email once the user's password has been updated.
 */
function buildPasswordChangedEmailHtml({
  recipientName = "",
  email = "",
  loginUrl = "http://localhost:5173",
  lang = "en",
}) {
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const align = isAr ? "right" : "left";
  const safeName = escapeHtml(recipientName || (isAr ? "عزيزي المتعلم" : "Learner"));
  const safeEmail = escapeHtml(email);
  const safeLogin = escapeHtml(loginUrl);

  const brandTitle = isAr ? "منصة أثر التعليمية" : "Athar Educational Platform";
  const heading = isAr ? "تم تحديث كلمة المرور بنجاح" : "Your Password Was Updated";
  const body1 = isAr
    ? `تم تغيير كلمة المرور الخاصة بحسابك (<strong>${safeEmail}</strong>) بنجاح. يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة.`
    : `The password for your Athar Educational Platform account (<strong>${safeEmail}</strong>) was successfully changed. You can now sign in with your new password.`;
  const ctaText = isAr ? "تسجيل الدخول الآن" : "Sign In to Platform";
  const warn = isAr
    ? "إذا لم تقم بهذا التغيير، يرجى التواصل فوراً مع مسؤول المنصة أو المحاضر لتأمين حسابك."
    : "If you did not make this change, please contact your instructor or platform administrator immediately to secure your account.";

  return `<!DOCTYPE html>
<html lang="${isAr ? "ar" : "en"}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(heading)}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b1522;font-family:'Segoe UI',Tahoma,Arial,sans-serif;color:#1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:linear-gradient(135deg,#07131d 0%,#0f293a 100%);padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <tr>
            <td style="background:linear-gradient(120deg,#064e3b 0%,#0d9488 100%);padding:28px 32px;text-align:center;">
              <div style="color:#a7f3d0;font-size:12px;font-weight:700;margin-bottom:8px;">${escapeHtml(brandTitle)}</div>
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:800;">${escapeHtml(heading)}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 32px;text-align:${align};direction:${dir};">
              <p style="margin:0 0 12px;font-size:15px;font-weight:700;color:#0f172a;">${isAr ? `مرحباً ${safeName}،` : `Hello ${safeName},`}</p>
              <p style="margin:0 0 22px;font-size:14px;line-height:1.7;color:#334155;">${body1}</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="center" style="padding-bottom:22px;">
                    <a href="${safeLogin}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:linear-gradient(90deg,#059669 0%,#0284c7 100%);color:#ffffff;text-decoration:none;font-size:14px;font-weight:800;padding:12px 28px;border-radius:10px;">
                      ${escapeHtml(ctaText)}
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0;font-size:12.5px;line-height:1.6;color:#64748b;background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:12px 14px;color:#991b1b;">
                ${escapeHtml(warn)}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

router.post("/send-reset-email", async (req, res) => {
  const { email, recipientName = "", resetLink = "", lang = "en" } = req.body || {};
  if (!email) {
    return res.status(400).json({ success: false, error: "Email is required." });
  }

  const smtp = resolveSmtpConfig();
  const html = buildPasswordResetEmailHtml({ recipientName, email, resetLink, lang });

  if (!smtp.isConfigured || !resetLink) {
    return res.json({
      success: true,
      sentByServer: false,
      fallbackToFirebaseClient: true,
      smtpConfigured: smtp.isConfigured,
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
    });

    const subject =
      lang === "ar"
        ? "إعادة تعيين كلمة المرور | منصة أثر التعليمية"
        : "Reset Your Password | Athar Educational Platform";

    const info = await transporter.sendMail({
      from: smtp.from,
      to: email,
      subject,
      html,
      text: `${subject}\n\n${resetLink}`,
    });

    return res.json({
      success: true,
      sentByServer: true,
      provider: "smtp",
      messageId: info.messageId,
    });
  } catch (err) {
    console.error("SMTP reset email error:", err.message);
    return res.json({
      success: true,
      sentByServer: false,
      fallbackToFirebaseClient: true,
      warning: err.message,
    });
  }
});

router.post("/send-reset-confirmation", async (req, res) => {
  const { email, recipientName = "", loginUrl = "", lang = "en" } = req.body || {};
  if (!email) {
    return res.status(400).json({ success: false, error: "Email is required." });
  }

  const smtp = resolveSmtpConfig();
  if (!smtp.isConfigured) {
    return res.json({ success: true, sentByServer: false, smtpConfigured: false });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: { user: smtp.user, pass: smtp.pass },
    });

    const subject =
      lang === "ar"
        ? "تم تحديث كلمة المرور بنجاح | منصة أثر التعليمية"
        : "Password Updated Successfully | Athar Educational Platform";

    const html = buildPasswordChangedEmailHtml({
      recipientName,
      email,
      loginUrl: loginUrl || process.env.CLIENT_URL || "http://localhost:5173",
      lang,
    });

    const info = await transporter.sendMail({
      from: smtp.from,
      to: email,
      subject,
      html,
      text:
        lang === "ar"
          ? `تم تحديث كلمة مرورك بنجاح لحساب ${email}. يمكنك الآن تسجيل الدخول.`
          : `Your password for ${email} has been updated successfully. You can now sign in.`,
    });

    return res.json({ success: true, sentByServer: true, messageId: info.messageId });
  } catch (err) {
    console.error("SMTP confirmation email error:", err.message);
    return res.json({ success: true, sentByServer: false, warning: err.message });
  }
});

router.get("/email-preview", (req, res) => {
  const type = req.query.type === "changed" ? "changed" : "reset";
  const lang = req.query.lang === "ar" ? "ar" : "en";
  const sampleEmail = "student@athar.edu";
  const sampleName = lang === "ar" ? "أحمد محمد" : "Ahmed Mohamed";
  const sampleLink = `${process.env.CLIENT_URL || "http://localhost:5173"}/?mode=resetPassword&oobCode=SAMPLE_CODE`;

  const html =
    type === "changed"
      ? buildPasswordChangedEmailHtml({ recipientName: sampleName, email: sampleEmail, lang })
      : buildPasswordResetEmailHtml({ recipientName: sampleName, email: sampleEmail, resetLink: sampleLink, lang });

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.send(html);
});

router._test = {
  buildPasswordResetEmailHtml,
  buildPasswordChangedEmailHtml,
  resolveSmtpConfig,
};

module.exports = router;
