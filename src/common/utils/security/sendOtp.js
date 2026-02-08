import nodemailer from "nodemailer";
export const generateOtp = () => {
      return  Math.floor(100000 + Math.random() * 900000).toString();
}

export const compareOTP = (OTP, DBOtp) => {
    return OTP === DBOtp;
}
export const sendOTP = async (email, otp) => {
  const transport = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: true,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
  const mailOptions = {
    from: `Saraha <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Otp Verification',
    text: `Your Otp is ${otp}.expire in 10 minute.`
  };

  await transport.sendMail(mailOptions);
};
