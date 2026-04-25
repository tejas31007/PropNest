const twilio = require('twilio');

const sendOTP = async (phoneNumber, otp) => {
  const message = `Your PropNest OTP is: ${otp}. Valid for 10 minutes.`;
  
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || process.env.TWILIO_ACCOUNT_SID === 'your_twilio_sid') {
    console.log(`[DEVELOPMENT] OTP for ${phoneNumber}: ${otp}`);
    return;
  }

  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: `+91${phoneNumber}`
    });
  } catch (error) {
    console.error('Twilio Error:', error.message);
  }
};

const sendDealNotification = async (phoneNumber, message) => {
  if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || process.env.TWILIO_ACCOUNT_SID === 'your_twilio_sid') {
    console.log(`[DEVELOPMENT] SMS to ${phoneNumber}: ${message}`);
    return;
  }

  const client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: `+91${phoneNumber}`
    });
  } catch (error) {
    console.error('Twilio Error:', error.message);
  }
};

module.exports = { sendOTP, sendDealNotification };
