import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  service: 'gmail', // or another email service
  auth: {
    user: process.env.SENDER_EMAIL, // Your email
    pass: process.env.SENDER_PASSWORD // App password or actual password
  }
});

export default transporter;
