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
