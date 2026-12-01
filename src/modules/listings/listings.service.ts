import { ICreateListingDataPayload } from "./listings.types";
import { ListingModel } from "./listings.model";

export const createListingData = async (data: ICreateListingDataPayload) => {
  await ListingModel.create(data);
};

export const getAllListings = async () => {
  return await ListingModel.findAll();
};

export const getListingById = async (id: string) => {
  return await ListingModel.findByPk(id);
};
