const Razorpay = require('razorpay');
require('dotenv').config();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

exports.createOrder = async (req, res) => {
  try {
    const options = {
      amount: req.body.amount * 100,
      currency: 'INR'
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json(order);
  } catch (err) {
    res.status(500).json(err);
  }
};