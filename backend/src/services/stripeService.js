const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Create payment intent
exports.createPaymentIntent = async (donation) => {
  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(donation.amount * 100), // Convert to cents
      currency: donation.currency.toLowerCase(),
      metadata: {
        donation_id: donation.id,
        donor_id: donation.donor_id,
        child_id: donation.child_id || 'general'
      }
    });

    return {
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    };
  } catch (error) {
    console.error('Stripe payment intent error:', error);
    throw new Error('Payment processing failed');
  }
};

// Create subscription for recurring donations
exports.createSubscription = async (donation, customerId) => {
  try {
    // Create price
    const price = await stripe.prices.create({
      unit_amount: Math.round(donation.amount * 100),
      currency: donation.currency.toLowerCase(),
      recurring: {
        interval: donation.recurring_frequency
      },
      product_data: {
        name: `Donation to CharityCare${donation.child_id ? ' - Child Sponsorship' : ''}`
      }
    });

    // Create subscription
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: price.id }],
      metadata: {
        donation_id: donation.id,
        donor_id: donation.donor_id,
        child_id: donation.child_id || 'general'
      }
    });

    return {
      success: true,
      subscriptionId: subscription.id,
      status: subscription.status
    };
  } catch (error) {
    console.error('Stripe subscription error:', error);
    throw new Error('Subscription creation failed');
  }
};

// Construct webhook event
exports.constructWebhookEvent = (body, signature) => {
  try {
    return stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    throw new Error('Invalid webhook signature');
  }
};

// Refund payment
exports.refundPayment = async (paymentIntentId, amount) => {
  try {
    const refund = await stripe.refunds.create({
      payment_intent: paymentIntentId,
      amount: amount ? Math.round(amount * 100) : undefined
    });

    return {
      success: true,
      refundId: refund.id,
      status: refund.status
    };
  } catch (error) {
    console.error('Stripe refund error:', error);
    throw new Error('Refund processing failed');
  }
};
