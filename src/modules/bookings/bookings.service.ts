import { Model } from "sequelize";
import { sequelize } from "../../common/services/sequelize";
import { ListingModel } from "../listings/listings.model";
import { BookingFailedError } from "./bookings.errors";
import { BookingModel } from "./bookings.model";
import {
  IBookingAttributes,
  ICreateBookingDataPayload,
} from "./bookings.types";

export const createBookingData = async (data: ICreateBookingDataPayload) => {
  let result: Model<IBookingAttributes, ICreateBookingDataPayload>;

  try {
    result = await sequelize.transaction(async (t) => {
      const listing = await ListingModel.findByPk(data.listingId, {
        transaction: t,
      });

      if (!listing) {
        // can be more specific error, but not now
        throw new BookingFailedError();
      }

      const booking = await BookingModel.create(data, { transaction: t });

      // a bit artificial, but increasing the listing price after each booking, just for the sake of transaction demonstration
      await ListingModel.update(
        { price: Math.floor(listing.getDataValue("price") * 1.1) },
        { where: { id: data.listingId }, transaction: t },
      );

      return booking;
    });
  } catch (error) {
    throw new BookingFailedError();
  }
};
