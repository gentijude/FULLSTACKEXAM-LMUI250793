const Property = require('../models/Property');

/**
 * LAYER 3 — Data Repository.
 * Pure data-access functions. No business rules, no req/res, no validation
 * beyond what Mongoose enforces at the schema level.
 */

function createProperty(data) {
  return Property.create(data);
}

function findById(id) {
  return Property.findById(id).populate('author', 'username fullName avatarUrl');
}

/**
 * Builds and runs the public feed query.
 * filters: { city?, minPrice?, maxPrice?, propertyType? }
 */
function findPublic(filters = {}, { page = 1, limit = 12 } = {}) {
  const query = {};

  if (filters.city) {
    query['location.city'] = new RegExp(`^${escapeRegex(filters.city)}`, 'i');
  }
  if (filters.propertyType) {
    query.propertyType = filters.propertyType;
  }
  if (filters.minPrice != null || filters.maxPrice != null) {
    query.price = {};
    if (filters.minPrice != null) query.price.$gte = filters.minPrice;
    if (filters.maxPrice != null) query.price.$lte = filters.maxPrice;
  }

  const skip = (page - 1) * limit;

  return Promise.all([
    Property.find(query)
      .populate('author', 'username fullName avatarUrl')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Property.countDocuments(query),
  ]);
}

function findByAuthor(authorId) {
  return Property.find({ author: authorId }).sort({ createdAt: -1 });
}

function updateById(id, data) {
  return Property.findByIdAndUpdate(id, data, { new: true, runValidators: true });
}

function deleteById(id) {
  return Property.findByIdAndDelete(id);
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  createProperty,
  findById,
  findPublic,
  findByAuthor,
  updateById,
  deleteById,
};
