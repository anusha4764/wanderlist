const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true },
  country: { type: String, required: true },
  city: { type: String, required: true },
  description: { type: String },
  category: {
    type: String,
    enum: ['Beach', 'Mountain', 'City', 'Desert', 'Forest', 'Cultural', 'Adventure', 'Other'],
    default: 'Other'
  },
  coverImage: { type: String }, // URL
  coordinates: {
    lat: { type: Number },
    lng: { type: Number }
  },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  visited: { type: Boolean, default: false },
  visitedDate: { type: Date },
  notes: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Wishlist', wishlistSchema);