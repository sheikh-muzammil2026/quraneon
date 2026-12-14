import nodemailer from "nodemailer";
import { siteConfig } from "@/config/siteConfig";

/**
 * Creates Nodemailer Transporter using environment variables
 */
function createTransporter() {
  const host = String(process.env.SMTP_HOST || "smtp.gmail.com").trim();
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = String(process.env.SMTP_USER || "").trim();
  const pass = String(process.env.SMTP_PASS || "").replace(/\s+/g, "").trim();

  if (!user || !pass) {
    const err = new Error(
      "ইমেইল সার্ভার (SMTP_USER / SMTP_PASS) কনফিগার করা হয়নি। অনুগ্রহ করে .env ফাইল যাচাই করুন।"
    );
    err.code = "SMTP_NOT_CONFIGURED";
    throw err;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    requireTLS: port === 587,
    auth: {
      user,
      pass,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
}

/**
 * Sends a 6-digit OTP email for email change or verification
 */
export async function sendOtpEmail({ toEmail, otp, userName }) {
  const instituteNameBn = siteConfig.identity.name.bn;
  const instituteNameEn = siteConfig.identity.name.en;
  const fromAddress =
    process.env.SMTP_FROM ||
    (process.env.SMTP_USER
      ? `"${instituteNameEn}" <${process.env.SMTP_USER}>`
      : `"${instituteNameEn}" <${siteConfig.contact.email}>`);

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="utf-8">
      <title>ইমেইল পরিবর্তনের ভেরিফিকেশন কোড</title>
      <style>
        body { font-family: 'Bornomala', 'Epilogue', sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; color: #1e293b; }
        .container { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #90CAF9; box-shadow: 0 4px 12px rgba(13, 71, 161, 0.08); }
        .header { background: #0D47A1; color: #ffffff; padding: 32px 24px; text-align: center; }
        .header h1 { margin: 0; font-size: 20px; font-weight: 800; letter-spacing: 0.5px; }
        .header p { margin: 6px 0 0 0; font-size: 13px; color: #90CAF9; }
        .content { padding: 32px 24px; }
        .greeting { font-size: 15px; font-weight: 600; margin-bottom: 12px; }
        .message { font-size: 14px; line-height: 1.6; color: #475569; margin-bottom: 24px; }
        .otp-box { background: #E3F2FD; border: 2px dashed #2196F3; border-radius: 12px; padding: 20px; text-align: center; margin: 24px 0; }
        .otp-code { font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #0D47A1; margin: 0; }
        .otp-sub { font-size: 12px; color: #1976D2; font-weight: 600; margin-top: 8px; }
        .warning { background: #FFF8E1; border-left: 4px solid #FFA000; padding: 12px 16px; border-radius: 6px; font-size: 12px; color: #78350F; line-height: 1.5; margin-top: 24px; }
        .footer { background: #F8FAFC; padding: 20px 24px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${instituteNameBn}</h1>
          <p>${instituteNameEn}</p>
        </div>
        <div class="content">
          <p class="greeting">আসসালামু আলাইকুম ${userName ? userName : "সম্মানিত ব্যবহারকারী"},</p>
          <p class="message">
            আপনার অ্যাকাউন্টের ইমেইল ঠিকানা পরিবর্তনের জন্য একটি অনুরোধ গ্রহণ করা হয়েছে। ইমেইল পরিবর্তন নিশ্চিত করতে নিচের ৬ ডিজিটের ভেরিফিকেশন ওটিপি (OTP) কোডটি ব্যবহার করুন:
          </p>
          <div class="otp-box">
            <p class="otp-code">${otp}</p>
            <p class="otp-sub">এই কোডটি পরবর্তী ১৫ মিনিটের জন্য কার্যকর থাকবে</p>
          </div>
          <div class="warning">
            <strong>সতর্কতা:</strong> আপনি যদি এই ইমেইল পরিবর্তনের অনুরোধ না করে থাকেন, তবে অবিলম্বে আমাদের সাথে যোগাযোগ করুন এবং আপনার অ্যাকাউন্টের পাসওয়ার্ড পরিবর্তন করুন। এই কোডটি কারও সাথে শেয়ার করবেন না।
          </div>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} ${instituteNameBn}। সর্বস্বত্ব সংরক্ষিত।</p>
          <p>সহযোগিতার জন্য ইমেইল: ${siteConfig.contact.email} | হোয়াটসঅ্যাপ: ${siteConfig.contact.whatsapp}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const transporter = createTransporter();

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: `[${siteConfig.identity.name.shortBn}] আপনার ভেরিফিকেশন কোড: ${otp}`,
      html: htmlContent,
    });
    return { success: true, simulated: false, messageId: info.messageId };
  } catch (error) {
    console.error("Nodemailer sendOtpEmail error:", error);
    throw error;
  }
}

/**
 * Sends a password reset OTP or notification
 */
export async function sendPasswordResetEmail({ toEmail, otp, userName }) {
  const instituteNameBn = siteConfig.identity.name.bn;
  const instituteNameEn = siteConfig.identity.name.en;
  const fromAddress =
    process.env.SMTP_FROM ||
    (process.env.SMTP_USER
      ? `"${instituteNameEn}" <${process.env.SMTP_USER}>`
      : `"${instituteNameEn}" <${siteConfig.contact.email}>`);

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="utf-8">
      <title>পাসওয়ার্ড রিসেট ভেরিফিকেশন কোড</title>
      <style>
        body { font-family: 'Bornomala', 'Epilogue', sans-serif; background-color: #f4f6f9; margin: 0; padding: 20px; color: #1e293b; }
        .container { max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #90CAF9; }
        .header { background: #0D47A1; color: #ffffff; padding: 28px 24px; text-align: center; }
        .header h1 { margin: 0; font-size: 18px; font-weight: 800; }
        .content { padding: 32px 24px; }
        .otp-box { background: #E3F2FD; border: 2px dashed #2196F3; border-radius: 12px; padding: 18px; text-align: center; margin: 20px 0; }
        .otp-code { font-size: 32px; font-weight: 900; letter-spacing: 6px; color: #0D47A1; margin: 0; }
        .footer { background: #F8FAFC; padding: 16px 24px; text-align: center; font-size: 11px; color: #64748b; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>${instituteNameBn}</h1>
        </div>
        <div class="content">
          <p>আসসালামু আলাইকুম ${userName ? userName : "সম্মানিত ব্যবহারকারী"},</p>
          <p>আপনার অ্যাকাউন্টের পাসওয়ার্ড রিসেট করার জন্য অনুরোধ করা হয়েছে। নিচের কোডটি ব্যবহার করে নতুন পাসওয়ার্ড সেট করুন:</p>
          <div class="otp-box">
            <p class="otp-code">${otp}</p>
            <p style="font-size:12px; color:#1976D2; margin-top:6px;">মেয়াদ: ১৫ মিনিট</p>
          </div>
          <p style="font-size:12px; color:#64748b;">আপনি এই অনুরোধ না করে থাকলে অবিলম্বে অ্যাডমিনের সাথে যোগাযোগ করুন।</p>
        </div>
        <div class="footer">
          <p>© ${new Date().getFullYear()} ${instituteNameBn}। সর্বস্বত্ব সংরক্ষিত।</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const transporter = createTransporter();

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: `[${siteConfig.identity.name.shortBn}] পাসওয়ার্ড রিসেট কোড: ${otp}`,
      html: htmlContent,
    });
    return { success: true, simulated: false, messageId: info.messageId };
  } catch (error) {
    console.error("Nodemailer sendPasswordResetEmail error:", error);
    throw error;
  }
}

/**
 * Unified 6-digit OTP email sender for:
 * - Better Auth emailOTP ("sign-in", "email-verification", "forget-password")
 * - Guest Course Admission verification ("course_enrollment")
 */
export async function sendVerificationOtpEmail({
  toEmail,
  otp,
  userName = "",
  purpose = "sign-in",
  courseTitle = "",
  expiryMinutes = 10,
}) {
  const instituteNameBn = siteConfig.identity.name.bn;
  const instituteNameEn = siteConfig.identity.name.en;
  const shortBn = siteConfig.identity.name.shortBn;
  const fromAddress =
    process.env.SMTP_FROM ||
    (process.env.SMTP_USER
      ? `"${instituteNameEn}" <${process.env.SMTP_USER}>`
      : `"${instituteNameEn}" <${siteConfig.contact.email}>`);

  const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  const expiryBn = String(expiryMinutes).replace(/\d/g, (d) => bnDigits[Number(d)]);

  let subjectTitle = "ইমেইল যাচাইকরণ কোড";
  let introMessage =
    "আপনার ইমেইল ঠিকানা যাচাই করতে নিচের ৬ ডিজিটের ভেরিফিকেশন কোডটি ব্যবহার করুন:";

  if (purpose === "course_enrollment") {
    subjectTitle = "কোর্স ভর্তি আবেদন যাচাইকরণ কোড";
    introMessage = courseTitle
      ? `আপনি "${courseTitle}" কোর্সে ভর্তির আবেদন করেছেন। আপনার ইমেইল নিশ্চিত করে ভর্তি আবেদন চূড়ান্ত করতে নিচের ৬ ডিজিটের ওটিপি (OTP) কোডটি প্রদান করুন:`
      : "আপনার কোর্স ভর্তি আবেদন চূড়ান্ত করতে নিচের ৬ ডিজিটের ওটিপি (OTP) কোডটি প্রদান করুন:";
  } else if (purpose === "sign-in") {
    subjectTitle = "পোর্টাল লগইন ভেরিফিকেশন কোড";
    introMessage = `${shortBn} পোর্টালে নিরাপদে লগইন সম্পন্ন করতে নিচের ৬ ডিজিটের ওটিপি (OTP) কোডটি ব্যবহার করুন:`;
  } else if (purpose === "email-verification") {
    subjectTitle = "অ্যাকাউন্ট ইমেইল যাচাইকরণ কোড";
    introMessage = `${shortBn}-এ আপনার নতুন অ্যাকাউন্টের ইমেইল যাচাই সম্পন্ন করতে নিচের ৬ ডিজিটের ওটিপি (OTP) কোডটি ব্যবহার করুন:`;
  } else if (purpose === "forget-password") {
    subjectTitle = "পাসওয়ার্ড রিসেট ভেরিফিকেশন কোড";
    introMessage =
      "আপনার পাসওয়ার্ড পুনরায় সেট করতে নিচের ৬ ডিজিটের ভেরিফিকেশন কোডটি ব্যবহার করুন:";
  }

  const safeCourseBanner = courseTitle
    ? `<div style="background:#F4F9FF;border:1px solid #90CAF9;border-radius:10px;padding:12px 16px;margin:0 0 18px 0;font-size:13px;color:#072B66;"><strong>নির্বাচিত কোর্স:</strong> ${courseTitle}</div>`
    : "";

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="bn">
    <head>
      <meta charset="utf-8">
      <title>${subjectTitle}</title>
    </head>
    <body style="font-family:'Bornomala','Epilogue',sans-serif;background-color:#E3F2FD;margin:0;padding:24px 12px;color:#072B66;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #90CAF9;box-shadow:0 8px 24px rgba(13,71,161,0.12);">
        <div style="background:linear-gradient(135deg,#072B66 0%,#0D47A1 60%,#2196F3 100%);color:#ffffff;padding:28px 24px;text-align:center;">
          <h1 style="margin:0;font-size:20px;font-weight:800;letter-spacing:0.3px;">${instituteNameBn}</h1>
          <p style="margin:6px 0 0 0;font-size:12px;color:#E3F2FD;">${instituteNameEn}</p>
        </div>
        <div style="padding:28px 24px;">
          <p style="font-size:15px;font-weight:700;color:#072B66;margin:0 0 12px 0;">
            আসসালামু আলাইকুম ${userName ? userName : "সম্মানিত শিক্ষার্থী"},
          </p>
          <p style="font-size:14px;line-height:1.7;color:#334155;margin:0 0 18px 0;">
            ${introMessage}
          </p>
          ${safeCourseBanner}
          <div style="background:#E3F2FD;border:2px dashed #2196F3;border-radius:14px;padding:22px 16px;text-align:center;margin:20px 0;">
            <p style="font-size:12px;font-weight:700;color:#0D47A1;margin:0 0 8px 0;text-transform:uppercase;letter-spacing:1px;">
              ৬-ডিজিটের যাচাইকরণ কোড (OTP)
            </p>
            <p style="font-size:36px;font-weight:900;letter-spacing:10px;color:#072B66;margin:0;font-family:monospace;">
              ${otp}
            </p>
            <p style="font-size:12px;color:#0D47A1;font-weight:600;margin:10px 0 0 0;">
              এই কোডটি পরবর্তী ${expiryBn} মিনিটের জন্য কার্যকর থাকবে
            </p>
          </div>
          <div style="background:#F4F9FF;border-left:4px solid #2196F3;padding:12px 14px;border-radius:8px;font-size:12px;color:#334155;line-height:1.6;">
            <strong>নিরাপত্তা সতর্কতা:</strong> এই যাচাইকরণ কোডটি কারও সাথে শেয়ার করবেন না। আপনি যদি এই অনুরোধ না করে থাকেন, তবে অনুগ্রহ করে এই ইমেইলটি উপেক্ষা করুন।
          </div>
        </div>
        <div style="background:#F8FBFF;padding:18px 24px;text-align:center;border-top:1px solid #E3F2FD;font-size:11px;color:#64748b;">
          <p style="margin:0 0 4px 0;">© ${new Date().getFullYear()} ${instituteNameBn}। সর্বস্বত্ব সংরক্ষিত।</p>
          <p style="margin:0;">ইমেইল: ${siteConfig.contact.email} | হোয়াটসঅ্যাপ: ${siteConfig.contact.whatsapp}</p>
        </div>
      </div>
    </body>
    </html>
  `;

  const transporter = createTransporter();

  try {
    const info = await transporter.sendMail({
      from: fromAddress,
      to: toEmail,
      subject: `[${shortBn}] ${subjectTitle}: ${otp}`,
      html: htmlContent,
    });
    return { success: true, simulated: false, messageId: info.messageId };
  } catch (error) {
    console.error("Nodemailer sendVerificationOtpEmail error:", error);
    throw error;
  }
}
