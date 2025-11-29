/* eslint-disable @typescript-eslint/no-unused-vars */
import { Resend } from 'resend';
import config from '../config/env';
import logger from '../utils/logger';

const resend = new Resend(config.integrations.resend.apiKey);

export interface TemplateData {
  heading: string;
  first_name: string;
  text: string;
  otp?: string; // Keep for other flows (e.g., 2FA)
  resetLink?: string; // Add for password reset
}

export interface EmailOptions {
  emailTo: string | string[];
  emailFrom?: string;
  subject: string;
  templateId: string; // Resend uses HTML, but you can map this to a template name
  dynamicTemplateData: TemplateData;
}

/**
 * Sends email via Resend.
 * Note: Resend does not use "templateId" like SendGrid.
 * Instead, we render HTML from a local template or use a helper.
 */
export async function sendMail(emailOptions: EmailOptions): Promise<any> {
  try {
    const { emailTo, emailFrom, subject, dynamicTemplateData } = emailOptions;
    const html = renderEmailTemplate(dynamicTemplateData);

    const msg = {
      from: emailFrom || config.application.systemEmailSender,
      to: emailTo,
      subject,
      html
    };
    const result = await resend.emails.send(msg);
    console.log(html);
    logger.info(`[EMAIL SENT] To: ${Array.isArray(emailTo) ? emailTo.join(', ') : emailTo}`);
    return result;
  } catch (error: any) {
    logger.error(`[RESEND EMAIL ERROR] ${error.message || JSON.stringify(error)}`);
    throw error;
  }
}

// Simple template renderer (replace with Handlebars/EJS if complex)
function renderEmailTemplate(data: TemplateData): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 20px auto;">
    ${data.heading ? ` <h2>${data.heading}</h2>` : ''}
      <p>Hi ${data.first_name},</p>
      <p>${data.text}</p>
<a href="${data.resetLink}" 
               style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              Reset Password
            </a>
            
            <hr />
      <p>— Levi Aggregator Team</p>
    </div>
  `;
}

function renderPasswordResetTemplate(data: TemplateData & { resetLink?: string }): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 20px auto; padding: 20px; border: 1px solid #eee; border-radius: 8px; background-color: #fafafa;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #2563eb; margin: 0;">🔐 Levi Aggregator</h1>
        <p style="color: #6b7280; margin: 8px 0;">Unified Banking API Infrastructure</p>
      </div>

      <h2 style="color: #1e293b;">${data.heading}</h2>
      
      <p>Hi ${data.first_name},</p>
      
      <p>${data.text}</p>

      ${
        data.resetLink
          ? `<div style="text-align: center; margin: 30px 0;">
            <a href="${data.resetLink}" 
               style="background-color: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p style="font-size: 14px; color: #64748b; text-align: center;">
            Or copy and paste this link:<br/>
            <a href="${data.resetLink}" style="color: #2563eb;">${data.resetLink}</a>
          </p>`
          : ''
      }

      <p>If you didn’t request this, please ignore this email.</p>

      <hr style="margin: 32px 0; border-color: #e2e8f0;" />
      
      <p style="font-size: 14px; color: #64748b; text-align: center;">
        © ${new Date().getFullYear()} LeviFinance. All rights reserved.
      </p>
    </div>
  `;
}
