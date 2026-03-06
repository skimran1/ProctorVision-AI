const cron = require('node-cron');
const Test = require('../models/Test');
const Notification = require('../models/Notification');
const { sendEmail } = require('../services/emailService');

// Run every minute to check for scheduled tests
const checkScheduledTests = async () => {
    try {
        const now = new Date();
        const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

        // Find tests scheduled within the next hour (for reminders)
        const testsForReminder = await Test.find({
            isScheduled: true,
            status: 'Pending',
            scheduledDate: {
                $gte: now,
                $lte: oneHourLater
            }
        });

        // Send reminders
        for (const test of testsForReminder) {
            // Check if reminder already sent (you might want to add a field for this)
            await sendEmail(test.email, 'testReminder', test.employeeName, test.topic, 1);
        }

        // Find tests that should be assigned now
        const testsToAssign = await Test.find({
            isScheduled: true,
            status: 'Pending',
            scheduledDate: {
                $lte: now
            }
        });

        // Auto-assign tests
        for (const test of testsToAssign) {
            // Update status to make it available (remove scheduled flag)
            await Test.findByIdAndUpdate(test._id, {
                isScheduled: false,
                assignedDate: now
            });

            // Create notification
            await new Notification({
                recipientId: test.employeeId,
                sender: 'System',
                message: `Scheduled test "${test.topic}" is now available`,
                type: 'alert'
            }).save();

            // Send email
            await sendEmail(test.email, 'testAssigned', test.employeeName, test.topic, test._id);
        }

        if (testsToAssign.length > 0) {
            console.log(`Auto-assigned ${testsToAssign.length} scheduled tests`);
        }
    } catch (error) {
        console.error('Scheduler error:', error);
    }
};

// Schedule job to run every minute
const startScheduler = () => {
    cron.schedule('* * * * *', checkScheduledTests); // Every minute
    console.log('Test scheduler started - checking every minute');
};

module.exports = { startScheduler, checkScheduledTests };
