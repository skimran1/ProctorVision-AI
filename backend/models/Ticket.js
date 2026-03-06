const mongoose = require("mongoose");

const TicketSchema = new mongoose.Schema({
    employeeId: { type: String, required: true },
    email: { type: String, required: true },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    status: {
        type: String,
        enum: ["Open", "In Progress", "Resolved"],
        default: "Open"
    }
}, { timestamps: true });

module.exports = mongoose.model("Ticket", TicketSchema);

