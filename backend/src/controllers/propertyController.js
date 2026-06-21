const asyncHandler = require('../utils/asyncHandler');
const propertyService = require('../services/propertyService');

/**
 * LAYER 2.5 — Controller.
 * Parses req, delegates business logic to the service layer, shapes the
 * HTTP response and status code. No direct DB/Mongoose calls live here.
 */

// POST /api/properties — protected
const create = asyncHandler(async (req, res) => {
  const listing = await propertyService.createListing(req.user.id, req.body);
  res.status(201).json({ success: true, data: listing });
});

// GET /api/properties — public, supports ?city=&minPrice=&maxPrice=&propertyType=&page=&limit=
const listPublic = asyncHandler(async (req, res) => {
  const { city, minPrice, maxPrice, propertyType, page, limit } = req.query;
  const result = await propertyService.getPublicListings(
    { city, minPrice, maxPrice, propertyType },
    { page, limit }
  );
  res.status(200).json({ success: true, ...result });
});

// GET /api/properties/mine — protected, "My Listings"
const listMine = asyncHandler(async (req, res) => {
  const listings = await propertyService.getMyListings(req.user.id);
  res.status(200).json({ success: true, data: listings });
});

// GET /api/properties/:id — public
const getOne = asyncHandler(async (req, res) => {
  const listing = await propertyService.getListingById(req.params.id);
  res.status(200).json({ success: true, data: listing });
});

// PUT /api/properties/:id — protected, owner-only (403 enforced in service)
const update = asyncHandler(async (req, res) => {
  const updated = await propertyService.updateListing(req.params.id, req.user.id, req.body);
  res.status(200).json({ success: true, data: updated });
});

// DELETE /api/properties/:id — protected, owner-only (403 enforced in service)
const remove = asyncHandler(async (req, res) => {
  await propertyService.deleteListing(req.params.id, req.user.id);
  res.status(200).json({ success: true, message: 'Listing deleted' });
});

module.exports = { create, listPublic, listMine, getOne, update, remove };
