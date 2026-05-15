const twilio = require('twilio');

// Only initialize if credentials are provided
let client = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
  client = twilio(
    process.env.TWILIO_ACCOUNT_SID,
    process.env.TWILIO_AUTH_TOKEN
  );
}

// Send SMS
exports.sendSMS = async (to, message) => {
  try {
    if (!client) {
      console.log('⚠️ SMS service not configured. Message would be sent to:', to);
      return { success: true, message: 'SMS service not configured' };
    }

    const result = await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to
    });

    console.log('✅ SMS sent:', result.sid);
    return result;
  } catch (error) {
    console.error('❌ SMS sending failed:', error);
    throw error;
  }
};

// Send bulk SMS
exports.sendBulkSMS = async (recipients, message) => {
  try {
    const promises = recipients.map(phone => this.sendSMS(phone, message));
    const results = await Promise.allSettled(promises);
    
    const successful = results.filter(r => r.status === 'fulfilled').length;
    const failed = results.filter(r => r.status === 'rejected').length;

    console.log(`✅ SMS sent: ${successful} successful, ${failed} failed`);
    return { successful, failed };
  } catch (error) {
    console.error('❌ Bulk SMS sending failed:', error);
    throw error;
  }
};
