import nodemailer from "nodemailer";

const clean = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function POST(request) {
  try {
    const body = await request.json();
    const name = clean(body.name, 100).replace(/[\r\n"<>]/g, " ");
    const email = clean(body.email, 200);
    const message = clean(body.message, 5000);

    // Honeypot: only bots fill this in. Answer as normal so they move on.
    if (body.website) {
      return Response.json({ success: true, message: "Email sent successfully" });
    }

    if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return Response.json({ error: "All fields are required" }, { status: 400 });
    }

    // Create SMTP transporter
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465, // SSL port
      secure: true, // true for port 465, false for 587
      auth: {
        user: process.env.EMAIL_USER, // your Gmail address
        pass: process.env.EMAIL_PASS, // your Gmail app password
      },
    });

    await transporter.sendMail({
      from: { name, address: process.env.EMAIL_USER },
      replyTo: email,
      to: "vighneshprasad12@gmail.com",
      subject: `New message from ${name}`,
      text: `
Name: ${name}
Email: ${email}
Message: ${message}
      `,
    });

    return Response.json({ success: true, message: "Email sent successfully" });
  } catch (error) {
    console.error("Email sending error:", error);
    return Response.json({ success: false, error: "Email could not be sent" }, { status: 500 });
  }
}
