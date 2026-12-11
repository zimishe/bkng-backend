import { ICreateListingDataPayload } from "./listings.types";
import { ListingModel } from "./listings.model";
import { cacheDel, cacheGet, cacheSet } from "../../common/services/redis";

const CACHE_TTL_SECONDS = 60; // 1 minute
const ALL_LISTINGS_KEY = "listings:all";
const listingKey = (id: string) => `listings:${id}`;

// Call whenever listings change (create, price update, etc.) so stale data is not served
export const clearListingsCache = async (id?: string) => {
  const keys = id ? [ALL_LISTINGS_KEY, listingKey(id)] : [ALL_LISTINGS_KEY];

  await cacheDel(keys);
};

export const createListingData = async (data: ICreateListingDataPayload) => {
  await ListingModel.create(data);

  await clearListingsCache();
};

export const getAllListings = async () => {
  const cached = await cacheGet(ALL_LISTINGS_KEY);

  if (cached) {
    return cached;
  }

  const listings = await ListingModel.findAll();

  await cacheSet(ALL_LISTINGS_KEY, listings, CACHE_TTL_SECONDS);

  return listings;
};

export const getListingById = async (id: string) => {
  const cached = await cacheGet(listingKey(id));

  if (cached) {
    return cached;
  }

  const listing = await ListingModel.findByPk(id);

  // Only cache found listings, so "not found" is never stuck in the cache
  if (listing) {
    await cacheSet(listingKey(id), listing, CACHE_TTL_SECONDS);
  }

  return listing;
};
