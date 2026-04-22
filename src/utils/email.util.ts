import nodemailer from 'nodemailer';
import { env } from '../config/env';

const transporter = nodemailer.createTransport({
  host: env.EMAIL_HOST,
  port: env.EMAIL_PORT,
  secure: false,
  auth: {
    user: env.EMAIL_USER,
    pass: env.EMAIL_PASS,
  },
});

export const sendEmail = async (to: string, subject: string, html: string) => {
  const info = await transporter.sendMail({
    from: `"Cooperative" <${env.EMAIL_USER}>`,
    to,
    subject,
    html,
  });

  return info;
};

export const sendVerificationEmail = async (to: string, token: string) => {
  const verificationUrl = `http://localhost:3000/verify-email?token=${token}`;
  const html = `
    <h1>Email Verification</h1>
    <p>Welcome to Cooperative! Please verify your email address to complete your registration.</p>
    <a href="${verificationUrl}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
      Verify Email
    </a>
    <p>Or copy this link: ${verificationUrl}</p>
    <p>This link expires in 24 hours.</p>
    <p>If you didn't create this account, please ignore this email.</p>
  `;
  return sendEmail(to, 'Verify Your Email Address', html);
};

export const sendResetPasswordEmail = async (to: string, token: string) => {
  const resetUrl = `http://localhost:3000/reset-password?token=${token}`;
  const html = `
    <h1>Password Reset Request</h1>
    <p>Click the link below to reset your password:</p>
    <a href="${resetUrl}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
      Reset Password
    </a>
    <p>Or copy this link: ${resetUrl}</p>
    <p>This link expires in 1 hour.</p>
    <p>If you didn't request a password reset, please ignore this email.</p>
  `;
  return sendEmail(to, 'Password Reset', html);
};
