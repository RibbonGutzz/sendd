
const Stripe = require('stripe');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' };
  try {
    const { amount } = JSON.parse(event.body || '{}');
    const cents = Math.round(Number(amount));
    if (!Number.isFinite(cents) || cents < 100 || cents > 100000) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid amount' }) };
    }
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const origin = event.headers.origin || `https://${event.headers.host}`;
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [{
        price_data: { currency: 'usd', product_data: { name: 'Donation' }, unit_amount: cents },
        quantity: 1,
      }],
      success_url: `${origin}/?paid=1`,
      cancel_url: `${origin}/`,
    });
    return { statusCode: 200, body: JSON.stringify({ url: session.url }) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ error: 'Server error' }) };
  }
};
