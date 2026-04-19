import nodemailer from 'nodemailer'

// Build transporter from env vars
// Supports Gmail, Outlook, or any SMTP provider
function getTransporter() {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    return null // email disabled — log instead
  }

  return nodemailer.createTransport({
    host:   process.env.EMAIL_HOST   || 'smtp.gmail.com',
    port:   Number(process.env.EMAIL_PORT || 587),
    secure: process.env.EMAIL_PORT === '465',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  })
}

const FROM = (name = 'Kira Store') =>
  `"${name}" <${process.env.EMAIL_USER || 'noreply@kirastore.ye'}>`

// ── Welcome email after registration ─────────────────────
export async function sendWelcomeEmail({ to, name }) {
  const transporter = getTransporter()
  if (!transporter) {
    console.log(`[EMAIL DISABLED] Welcome email would go to ${to}`)
    return
  }
  try {
    await transporter.sendMail({
      from:    FROM(),
      to,
      subject: `أهلاً ${name} في كيرا ✦`,
      html: `
        <div dir="rtl" style="font-family:Cairo,sans-serif;max-width:520px;margin:0 auto;background:#0a1312;color:#d4e8e6;padding:40px 32px;border:1px solid rgba(46,196,182,0.15);">
          <h1 style="color:#2ec4b6;font-weight:300;font-size:1.8rem;margin:0 0 8px;">kir<em>a</em></h1>
          <p style="color:#4a6b69;font-size:0.75rem;letter-spacing:0.15em;text-transform:uppercase;margin:0 0 32px;">فن ترتديه</p>
          <h2 style="font-weight:300;font-size:1.4rem;margin:0 0 16px;">أهلاً وسهلاً، ${name} 👋</h2>
          <p style="color:#8fb8b5;line-height:1.9;margin:0 0 24px;">
            يسعدنا انضمامك لعائلة كيرا.<br/>
            الآن يمكنك تصفح مجموعتنا وترك تقييماتك بعد كل تجربة.
          </p>
          <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/#shop"
             style="display:inline-block;background:#2ec4b6;color:#0a1312;padding:12px 28px;text-decoration:none;font-weight:700;font-size:0.88rem;letter-spacing:0.05em;">
            تصفح المجموعة ←
          </a>
          <hr style="border:none;border-top:1px solid rgba(46,196,182,0.12);margin:32px 0;"/>
          <p style="color:#4a6b69;font-size:0.72rem;">
            Kira Store · kirastore.ye · @kirastore.ye
          </p>
        </div>
      `,
    })
  } catch (err) {
    console.error('[EMAIL] Welcome email failed:', err.message)
  }
}

// ── Review confirmation email ─────────────────────────────
export async function sendReviewConfirmEmail({ to, name, productName, rating }) {
  const transporter = getTransporter()
  if (!transporter) {
    console.log(`[EMAIL DISABLED] Review confirm email would go to ${to}`)
    return
  }
  const stars = '★'.repeat(rating) + '☆'.repeat(5 - rating)
  try {
    await transporter.sendMail({
      from:    FROM(),
      to,
      subject: `شكراً على تقييمك! ${stars}`,
      html: `
        <div dir="rtl" style="font-family:Cairo,sans-serif;max-width:520px;margin:0 auto;background:#0a1312;color:#d4e8e6;padding:40px 32px;border:1px solid rgba(46,196,182,0.15);">
          <h1 style="color:#2ec4b6;font-weight:300;font-size:1.8rem;margin:0 0 32px;">kir<em>a</em></h1>
          <h2 style="font-weight:300;font-size:1.3rem;margin:0 0 16px;">شكراً، ${name}! ✦</h2>
          <p style="color:#8fb8b5;line-height:1.9;margin:0 0 8px;">
            تم تسجيل تقييمك لـ <strong style="color:#d4e8e6;">${productName}</strong> بنجاح.
          </p>
          <p style="color:#e8b86d;font-size:1.4rem;margin:16px 0 24px;letter-spacing:0.1em;">${stars}</p>
          <p style="color:#4a6b69;font-size:0.82rem;line-height:1.8;">
            رأيك يساعدنا على التطور ويساعد العملاء الآخرين في اختياراتهم.
          </p>
          <hr style="border:none;border-top:1px solid rgba(46,196,182,0.12);margin:28px 0;"/>
          <p style="color:#4a6b69;font-size:0.72rem;">Kira Store · @kirastore.ye</p>
        </div>
      `,
    })
  } catch (err) {
    console.error('[EMAIL] Review confirm email failed:', err.message)
  }
}
