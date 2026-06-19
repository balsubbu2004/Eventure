import cron from "node-cron";
import nodemailer from "nodemailer";
import Event from "../src/models/Event.js";
import Registration from "../src/models/Registration.js";

// transporter setup
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SENDER_EMAIL,
    pass: process.env.SENDER_PASSWORD,
  },
});

// keep track of sent reminders
const sentReminders = new Set();

cron.schedule("* * * * *", async () => {
  try {
    const now = new Date();

    // 30 minutes from now
    const targetTimeStart = new Date(now.getTime() + 30 * 60000);
    const targetTimeEnd = new Date(now.getTime() + 31 * 60000); // 1 min window

    const events = await Event.find({
      dateTime: { $gte: targetTimeStart, $lt: targetTimeEnd },
    });

    for (const evt of events) {
      if (sentReminders.has(evt._id.toString())) continue; // skip already sent

      const registrations = await Registration.find({ event: evt._id });
      for (const reg of registrations) {
        const mailOptions = {
          from: process.env.SENDER_EMAIL,
          to: reg.email,
          subject: `Reminder: Event "${evt.eventTitle}" starts in 30 minutes!`,
          html: `<h2>⏰ Upcoming Event Reminder</h2>
                 <p>Dear <b>${reg.name}</b>,</p>
                 <p>Your registered event <b>${evt.eventTitle}</b> will start in 30 minutes.</p>
                 <p><b>Event Details:</b></p>
                 <ul>
                   <li>Date & Time: ${new Date(evt.dateTime).toLocaleString()}</li>
                   <li>Location: ${evt.venue || "To be announced"}</li>
                 </ul>
                 <p>See you there!</p>`,
        };
        await transporter.sendMail(mailOptions);
      }

      sentReminders.add(evt._id.toString()); // mark reminder sent
    }
  } catch (err) {
    console.error("Error sending reminder emails:", err);
  }
});
