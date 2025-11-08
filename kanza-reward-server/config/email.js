// import nodemailer from "nodemailer";

// export const createTransporter = () => {
//   if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
//     console.log("⚠️ EMAIL creds missing — email sending disabled");
//     return null;
//   }

//   return nodemailer.createTransport({
//     host: "smtp.gmail.com",  // default Gmail
//     port: 587,               // STARTTLS
//     secure: false,           // true only for 465
//     auth: {
//       user: process.env.EMAIL_USER,
//       pass: process.env.EMAIL_PASSWORD,
//     },
//   });
// };

// export const sendOTPEmail = async (email, otp) => {
//   const transporter = createTransporter();
//   if (!transporter) {
//     console.log(`OTP for ${email}: ${otp}`);
//     return { success: true, messageId: "console-log" };
//   }

//   const result = await transporter.sendMail({
//     from: process.env.EMAIL_USER,   // use your gmail as the sender
//     to: email,
//     subject: "Your OTP Code",
//     html: `
//       <div style="font-family: Arial; max-width:600px; margin:auto;">
//         <h2>Verification Code</h2>
//         <p>Use this code to continue:</p>
//         <h1 style="letter-spacing:3px;">${otp}</h1>
//         <p>Expires in 10 minutes.</p>
//       </div>
//     `,
//   });

//   console.log("OTP email sent:", result.messageId);
//   return { success: true, messageId: result.messageId };
// };
import nodemailer from "nodemailer";

export const createTransporter = () => {
  console.log("📧 Creating email transporter...");
  console.log("EMAIL_USER:", process.env.EMAIL_USER);
  console.log("EMAIL_PASSWORD:", process.env.EMAIL_PASSWORD ? "✅ Set" : "❌ Not set");

  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    console.log("⚠️ EMAIL creds missing — email sending disabled");
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",  // Use 'gmail' service for easier config
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

export const sendOTPEmail = async (email, otp) => {
  console.log(`📨 Attempting to send OTP to ${email}`);
  
  const transporter = createTransporter();
  
  if (!transporter) {
    console.log(`⚠️ No transporter - OTP for ${email}: ${otp}`);
    return { success: true, messageId: "console-log" };
  }

  try {
    const result = await transporter.sendMail({
      from: `"Kanza Reward" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Your OTP Code - Kanza Reward",
      html: `
        <div style="font-family: Arial, sans-serif; max-width:600px; margin:auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;">
          <h2 style="color: #E94E3D;">Verification Code</h2>
          <p>Use this code to complete your registration:</p>
          <div style="background: #f5f5f5; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0;">
            <h1 style="letter-spacing:5px; color: #E94E3D; margin: 0;">${otp}</h1>
          </div>
          <p style="color: #666;">This code will expire in 10 minutes.</p>
          <p style="color: #999; font-size: 12px;">If you didn't request this code, please ignore this email.</p>
        </div>
      `,
    });

    console.log("✅ OTP email sent successfully:", result.messageId);
    return { success: true, messageId: result.messageId };
    
  } catch (error) {
    console.error("❌ Failed to send OTP email:", error);
    console.log(`📝 OTP for ${email}: ${otp} (logged due to email error)`);
    // Don't throw - let registration continue
    return { success: false, error: error.message };
  }
};