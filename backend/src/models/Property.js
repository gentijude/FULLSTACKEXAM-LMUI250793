const mongoose = require('mongoose');

const PROPERTY_TYPES = ['Apartment', 'House', 'Studio'];

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: 120,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: 3000,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    location: {
      city: {
        type: String,
        required: [true, 'City is required'],
        trim: true,
        index: true,
      },
      country: {
        type: String,
        required: [true, 'Country is required'],
        trim: true,
      },
    },
    propertyType: {
      type: String,
      enum: { values: PROPERTY_TYPES, message: '{VALUE} is not a supported property type' },
      required: [true, 'Property type is required'],
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'A listing can have at most 10 images',
      },
    },
    // Schema optimization: reference, not embedding, so listings stay
    // lightweight and the author's profile can change independently.
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index supports the public feed's city + price-range filter/search
propertySchema.index({ 'location.city': 1, price: 1 });

module.exports = mongoose.model('Property', propertySchema);
module.exports.PROPERTY_TYPES = PROPERTY_TYPES;
