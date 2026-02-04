const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
  },
  username: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['Freelancer', 'Client', 'Admin'],
    required: true,
  },
  bio: {
    type: String,
    default: '',
  },
  // Freelancer specific fields
  skills: {
    type: [String],
    default: [],
  },
  portfolio: [{
    title: String,
    imageUrl: String,
    link: String,
  }],
  experience: {
    type: String,
    default: '',
  },
  // Client specific fields
  companyName: {
    type: String,
    default: '',
  },
  // Shared fields for ratings/reviews
  rating: {
    type: Number,
    default: 0,
  },
  reviews: [{
    reviewerName: String,
    comment: String,
    rating: Number,
    date: { type: Date, default: Date.now }
  }],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
