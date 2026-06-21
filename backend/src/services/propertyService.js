const ApiError = require('../utils/ApiError');
const propertyRepo = require('../repositories/propertyRepository');
const { PROPERTY_TYPES } = require('../models/Property');

/**
 * LAYER 2 — Service.
 * Business validation, ownership enforcement, and shaping of data that goes
 * to/from the repository layer. Controllers call into here; this layer never
 * touches req/res directly.
 */

function validateListingPayload(payload, { partial = false } = {}) {
  const { title, description, price, location, propertyType } = payload;
  const errors = [];

  if (!partial || title !== undefined) {
    if (!title || title.trim().length === 0) errors.push('Title is required');
  }
  if (!partial || description !== undefined) {
    if (!description || description.trim().length === 0) errors.push('Description is required');
  }
  if (!partial || price !== undefined) {
    if (price == null || Number.isNaN(Number(price)) || Number(price) < 0) {
      errors.push('Price must be a non-negative number');
    }
  }
  if (!partial || location !== undefined) {
    if (!location || !location.city || !location.country) {
      errors.push('Location city and country are required');
    }
  }
  if (!partial || propertyType !== undefined) {
    if (!PROPERTY_TYPES.includes(propertyType)) {
      errors.push(`Property type must be one of: ${PROPERTY_TYPES.join(', ')}`);
    }
  }

  if (errors.length) {
    throw ApiError.badRequest('Listing validation failed', errors);
  }
}

async function createListing(authorId, payload) {
  validateListingPayload(payload);
  const listing = await propertyRepo.createProperty({
    title: payload.title.trim(),
    description: payload.description.trim(),
    price: Number(payload.price),
    location: {
      city: payload.location.city.trim(),
      country: payload.location.country.trim(),
    },
    propertyType: payload.propertyType,
    images: Array.isArray(payload.images) ? payload.images : [],
    author: authorId,
  });
  return listing;
}

async function getPublicListings(rawFilters, rawPagination) {
  const filters = {
    city: rawFilters.city || undefined,
    propertyType: PROPERTY_TYPES.includes(rawFilters.propertyType)
      ? rawFilters.propertyType
      : undefined,
    minPrice: rawFilters.minPrice != null ? Number(rawFilters.minPrice) : undefined,
    maxPrice: rawFilters.maxPrice != null ? Number(rawFilters.maxPrice) : undefined,
  };

  if (filters.minPrice != null && Number.isNaN(filters.minPrice)) {
    throw ApiError.badRequest('minPrice must be a number');
  }
  if (filters.maxPrice != null && Number.isNaN(filters.maxPrice)) {
    throw ApiError.badRequest('maxPrice must be a number');
  }

  const page = Math.max(1, Number(rawPagination.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(rawPagination.limit) || 12));

  const [items, total] = await propertyRepo.findPublic(filters, { page, limit });
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
}

async function getMyListings(authorId) {
  return propertyRepo.findByAuthor(authorId);
}

async function getListingById(id) {
  const listing = await propertyRepo.findById(id);
  if (!listing) throw ApiError.notFound('Listing not found');
  return listing;
}

/**
 * Shared ownership guard: fetches the listing and verifies it exists AND
 * belongs to the requesting user. This is the core "Secure Route Guard &
 * Ownership" requirement — enforced server-side regardless of client state.
 */
async function assertOwnership(listingId, requestingUserId) {
  const listing = await propertyRepo.findById(listingId);
  if (!listing) throw ApiError.notFound('Listing not found');

  if (listing.author._id.toString() !== requestingUserId.toString()) {
    throw ApiError.forbidden('You do not have permission to modify this listing');
  }
  return listing;
}

async function updateListing(listingId, requestingUserId, payload) {
  await assertOwnership(listingId, requestingUserId);
  validateListingPayload(payload, { partial: true });

  const updates = {};
  if (payload.title !== undefined) updates.title = payload.title.trim();
  if (payload.description !== undefined) updates.description = payload.description.trim();
  if (payload.price !== undefined) updates.price = Number(payload.price);
  if (payload.location !== undefined) {
    updates.location = {
      city: payload.location.city?.trim(),
      country: payload.location.country?.trim(),
    };
  }
  if (payload.propertyType !== undefined) updates.propertyType = payload.propertyType;
  if (payload.images !== undefined) updates.images = payload.images;

  return propertyRepo.updateById(listingId, updates);
}

async function deleteListing(listingId, requestingUserId) {
  await assertOwnership(listingId, requestingUserId);
  await propertyRepo.deleteById(listingId);
}

module.exports = {
  createListing,
  getPublicListings,
  getMyListings,
  getListingById,
  updateListing,
  deleteListing,
};
