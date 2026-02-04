const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  milestoneId: { type: mongoose.Schema.Types.ObjectId, required: true },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  method: { type: String, default: 'Stripe' },
  status: {
    type: String,
    enum: ['Held', 'Released'],
    default: 'Held'
  }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
