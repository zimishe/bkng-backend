import { Request, Response } from "express";
import * as listingsService from "./listings.service";
import { ICreateListingDataPayload } from "./listings.types";

export const createListing = async (
  req: Request<{}, {}, ICreateListingDataPayload>,
  res: Response,
) => {
  await listingsService.createListingData(req.body);

  res.status(201).json({ message: "Listing created successfully!" });
};

export const getAllListings = async (_req: Request, res: Response) => {
  const listings = await listingsService.getAllListings();

  res.status(200).json(listings);
};

export const getListingById = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const listing = await listingsService.getListingById(String(req.params.id));

  if (!listing) {
    return res.status(404).json({ message: "Listing not found" });
  }

  res.status(200).json(listing);
};
