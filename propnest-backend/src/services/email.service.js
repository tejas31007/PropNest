const nodemailer = require('nodemailer');

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const baseTemplate = (content) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
    <h2 style="color: #0087EB; text-align: center;">PropNest</h2>
    <div style="color: #333; line-height: 1.6;">
      ${content}
    </div>
    <div style="margin-top: 30px; text-align: center; color: #888; font-size: 12px;">
      &copy; ${new Date().getFullYear()} PropNest. All rights reserved.
    </div>
  </div>
`;

const sendWelcomeEmail = async (email, name) => {
  if (process.env.EMAIL_USER === 'your_gmail') return console.log(`[DEVELOPMENT EMAIL] Welcome to ${email}`);
  
  const transporter = createTransporter();
  const html = baseTemplate(`
    <h3>Welcome to PropNest, ${name}!</h3>
    <p>We are thrilled to have you on board India's First Broker-Free Platform.</p>
    <p>Find your perfect property or list yours seamlessly.</p>
  `);

  await transporter.sendMail({
    from: `"PropNest" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'Welcome to PropNest',
    html
  });
};

const sendOTPEmail = async (email, otp) => {
  if (process.env.EMAIL_USER === 'your_gmail') return console.log(`[DEVELOPMENT EMAIL] OTP to ${email}: ${otp}`);

  const transporter = createTransporter();
  const html = baseTemplate(`
    <h3>Your OTP Code</h3>
    <p>Your verification code is:</p>
    <h2 style="background: #f4f4f4; padding: 10px; text-align: center; letter-spacing: 5px; color: #0087EB;">${otp}</h2>
    <p>This code is valid for 10 minutes.</p>
  `);

  await transporter.sendMail({
    from: `"PropNest" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: 'PropNest Verification Code',
    html
  });
};

const sendApprovalEmail = async (email, propertyTitle, approved) => {
  if (process.env.EMAIL_USER === 'your_gmail') return console.log(`[DEVELOPMENT EMAIL] Approval to ${email} for ${propertyTitle}`);

  const transporter = createTransporter();
  const statusHtml = approved 
    ? `<span style="color: green;">Approved</span>` 
    : `<span style="color: red;">Rejected</span>`;
  
  const html = baseTemplate(`
    <h3>Property Status Update</h3>
    <p>Your listing <strong>${propertyTitle}</strong> has been ${statusHtml}.</p>
    <p>Please log in to your dashboard to view the details.</p>
  `);

  await transporter.sendMail({
    from: `"PropNest" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Property Listing ${approved ? 'Approved' : 'Update'}`,
    html
  });
};

const sendDealFinalizedEmail = async (buyerEmail, builderEmail, dealSummary) => {
  if (process.env.EMAIL_USER === 'your_gmail') return console.log(`[DEVELOPMENT EMAIL] Deal finalized to ${buyerEmail} and ${builderEmail}`);

  const transporter = createTransporter();
  const html = baseTemplate(`
    <h3>Deal Finalized! 🎉</h3>
    <p>Congratulations! A deal has been successfully finalized on PropNest.</p>
    <div style="background: #f9f9f9; padding: 15px; border-radius: 8px;">
      ${dealSummary}
    </div>
    <p>Next steps will be communicated shortly.</p>
  `);

  await transporter.sendMail({
    from: `"PropNest" <${process.env.EMAIL_USER}>`,
    to: [buyerEmail, builderEmail].join(','),
    subject: 'Deal Successfully Finalized - PropNest',
    html
  });
};

module.exports = {
  sendWelcomeEmail,
  sendOTPEmail,
  sendApprovalEmail,
  sendDealFinalizedEmail
};
