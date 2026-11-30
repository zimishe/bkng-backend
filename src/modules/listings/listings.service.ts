import { ICreateListingDataPayload } from "./listings.types";
import { ListingModel } from "./listings.model";

export const createListingData = async (data: ICreateListingDataPayload) => {
  await ListingModel.create(data);
};
