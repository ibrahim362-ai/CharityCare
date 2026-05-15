const axios = require('axios');

const PAYPAL_API = process.env.NODE_ENV === 'production'
  ? 'https://api-m.paypal.com'
  : 'https://api-m.sandbox.paypal.com';

// Get PayPal access token
const getAccessToken = async () => {
  try {
    const auth = Buffer.from(
      `${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`
    ).toString('base64');

    const response = await axios.post(
      `${PAYPAL_API}/v1/oauth2/token`,
      'grant_type=client_credentials',
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    return response.data.access_token;
  } catch (error) {
    console.error('PayPal auth error:', error);
    throw new Error('PayPal authentication failed');
  }
};

// Create PayPal order
exports.createOrder = async (donation) => {
  try {
    const accessToken = await getAccessToken();

    const response = await axios.post(
      `${PAYPAL_API}/v2/checkout/orders`,
      {
        intent: 'CAPTURE',
        purchase_units: [{
          amount: {
            currency_code: donation.currency,
            value: donation.amount.toFixed(2)
          },
          description: `Donation to CharityCare${donation.child_id ? ' - Child Sponsorship' : ''}`,
          custom_id: donation.id
        }],
        application_context: {
          return_url: `${process.env.FRONTEND_URL}/donation/success`,
          cancel_url: `${process.env.FRONTEND_URL}/donation/cancel`
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      orderId: response.data.id,
      approvalUrl: response.data.links.find(link => link.rel === 'approve').href
    };
  } catch (error) {
    console.error('PayPal order creation error:', error);
    throw new Error('PayPal order creation failed');
  }
};

// Capture PayPal order
exports.captureOrder = async (orderId) => {
  try {
    const accessToken = await getAccessToken();

    const response = await axios.post(
      `${PAYPAL_API}/v2/checkout/orders/${orderId}/capture`,
      {},
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        }
      }
    );

    return {
      success: true,
      captureId: response.data.purchase_units[0].payments.captures[0].id,
      status: response.data.status
    };
  } catch (error) {
    console.error('PayPal capture error:', error);
    throw new Error('PayPal capture failed');
  }
};
