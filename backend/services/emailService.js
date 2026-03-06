const nodemailer = require('nodemailer');
require('dotenv').config();

// Prefer Resend API on cloud (Render etc.) — uses HTTPS, no SMTP port blocking
const useResend = !!process.env.RESEND_API_KEY;
let resendClient = null;
if (useResend) {
    try {
        const { Resend } = require('resend');
        resendClient = new Resend(process.env.RESEND_API_KEY);
    } catch (e) {
        console.warn('Resend package not found. Run: npm install resend');
    }
}

// Fallback: SMTP (Gmail etc.) — often blocked on Render (ENETUNREACH/ETIMEDOUT)
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || ''
    },
    connectionTimeout: parseInt(process.env.SMTP_CONNECTION_TIMEOUT || '10000', 10),
    greetingTimeout: parseInt(process.env.SMTP_GREETING_TIMEOUT || '10000', 10)
});

// Email templates
const templates = {
    // Invitation for newly created users (HR, employee, candidate)
    userInvite: (inviteLink, role) => ({
        subject: `You're invited to ProctorVision-AI (${role})`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #6366f1;">Welcome to ProctorVision-AI</h2>
                <p>You have been added as a <strong>${role}</strong> in ProctorVision-AI.</p>
                <p>To activate your account and set your password, please click the button below:</p>
                <div style="margin: 1.5rem 0;">
                    <a href="${inviteLink}" 
                       style="display: inline-block; padding: 0.75rem 1.5rem; background: #6366f1; color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: 600;">
                        Set Your Password
                    </a>
                </div>
                <p>If the button does not work, copy and paste this link into your browser:</p>
                <p style="word-break: break-all; color: #4b5563;">${inviteLink}</p>
                <p style="color: #6b7280; font-size: 0.9rem; margin-top: 2rem;">This link will expire in 24 hours.</p>
            </div>
        `
    }),
    // Forgot password / reset password
    passwordReset: (resetLink) => ({
        subject: 'Reset your ProctorVision-AI password',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #6366f1;">Password Reset Request</h2>
                <p>We received a request to reset the password for your ProctorVision-AI account.</p>
                <p>If you made this request, click the button below to set a new password:</p>
                <div style="margin: 1.5rem 0;">
                    <a href="${resetLink}" 
                       style="display: inline-block; padding: 0.75rem 1.5rem; background: #6366f1; color: #ffffff; text-decoration: none; border-radius: 999px; font-weight: 600;">
                        Reset Password
                    </a>
                </div>
                <p>If the button does not work, copy and paste this link into your browser:</p>
                <p style="word-break: break-all; color: #4b5563;">${resetLink}</p>
                <p style="color: #6b7280; font-size: 0.9rem; margin-top: 2rem;">If you did not request a password reset, you can safely ignore this email.</p>
            </div>
        `
    }),
    testAssigned: (employeeName, topic, testId) => ({
        subject: `New Test Assigned: ${topic}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #6366f1;">New Test Assignment</h2>
                <p>Hello ${employeeName},</p>
                <p>A new test has been assigned to you:</p>
                <div style="background: #f3f4f6; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                    <p><strong>Topic:</strong> ${topic}</p>
                    <p><strong>Test ID:</strong> ${testId}</p>
                </div>
                <p>Please log in to your dashboard to take the test.</p>
                <p style="color: #6b7280; font-size: 0.9rem;">This is an automated message from ProctorVision-AI.</p>
            </div>
        `
    }),
    testReminder: (employeeName, topic, hoursUntil) => ({
        subject: `Reminder: Test "${topic}" - ${hoursUntil} hours remaining`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #f59e0b;">Test Reminder</h2>
                <p>Hello ${employeeName},</p>
                <p>This is a reminder that you have a test scheduled:</p>
                <div style="background: #fef3c7; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                    <p><strong>Topic:</strong> ${topic}</p>
                    <p><strong>Time Remaining:</strong> ${hoursUntil} hours</p>
                </div>
                <p>Please log in to your dashboard to take the test.</p>
            </div>
        `
    }),
    testCompleted: (employeeName, topic, score, totalMarks) => ({
        subject: `Test Completed: ${topic}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #10b981;">Test Completed</h2>
                <p>Hello ${employeeName},</p>
                <p>Your test has been successfully submitted:</p>
                <div style="background: #d1fae5; padding: 1rem; border-radius: 8px; margin: 1rem 0;">
                    <p><strong>Topic:</strong> ${topic}</p>
                    <p><strong>Score:</strong> ${score} / ${totalMarks}</p>
                    <p><strong>Percentage:</strong> ${Math.round((score / totalMarks) * 100)}%</p>
                </div>
                <p>You can view detailed results in your dashboard.</p>
            </div>
        `
    })
};

const getFromAddress = () => {
    if (useResend && process.env.RESEND_FROM) return process.env.RESEND_FROM;
    if (useResend) return 'ProctorVision-AI <onboarding@resend.dev>';
    return `"ProctorVision-AI" <${process.env.SMTP_USER}>`;
};

const sendEmail = async (to, templateName, ...templateArgs) => {
    try {
        const template = templates[templateName];
        if (!template) {
            throw new Error(`Template ${templateName} not found`);
        }
        const emailContent = template(...templateArgs);

        // Resend API (works on Render; no SMTP port blocking)
        if (resendClient) {
            const { data, error } = await resendClient.emails.send({
                from: getFromAddress(),
                to: Array.isArray(to) ? to : [to],
                subject: emailContent.subject,
                html: emailContent.html
            });
            if (error) {
                console.error('Resend email error:', error);
                return { success: false, error: error.message };
            }
            console.log('Email sent via Resend:', data?.id);
            return { success: true, messageId: data?.id };
        }

        // SMTP fallback (local dev / when RESEND_API_KEY not set)
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.log(`Email not configured. Would send ${templateName} to ${to}`);
            return { success: false, message: 'Email not configured' };
        }

        const info = await transporter.sendMail({
            from: `"ProctorVision-AI" <${process.env.SMTP_USER}>`,
            to,
            ...emailContent
        });
        console.log('Email sent (SMTP):', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Email sending error:', error);
        if (error.code === 'ETIMEDOUT' || error.code === 'ECONNREFUSED' || error.code === 'ENETUNREACH' || error.message?.includes('Connection timeout')) {
            console.warn('SMTP connection failed (common on cloud e.g. Render). Set RESEND_API_KEY to use Resend over HTTPS.');
        }
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendEmail,
    templates
};
