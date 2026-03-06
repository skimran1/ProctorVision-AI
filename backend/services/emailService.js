const nodemailer = require('nodemailer');
require('dotenv').config();

// Create transporter (configure with your email service)
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER || '',
        pass: process.env.SMTP_PASS || ''
    }
});

// Email templates
const templates = {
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

const sendEmail = async (to, templateName, ...templateArgs) => {
    try {
        // Skip if email is not configured
        if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
            console.log(`Email not configured. Would send ${templateName} to ${to}`);
            return { success: false, message: 'Email not configured' };
        }

        const template = templates[templateName];
        if (!template) {
            throw new Error(`Template ${templateName} not found`);
        }

        const emailContent = template(...templateArgs);
        
        const info = await transporter.sendMail({
            from: `"ProctorVision-AI" <${process.env.SMTP_USER}>`,
            to: to,
            ...emailContent
        });

        console.log(`Email sent: ${info.messageId}`);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Email sending error:', error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendEmail,
    templates
};
