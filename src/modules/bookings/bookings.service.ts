import { Model } from "sequelize";
import { sequelize } from "../../common/services/sequelize";
import { ListingModel } from "../listings/listings.model";
import { clearListingsCache } from "../listings/listings.service";
import { BookingFailedError } from "./bookings.errors";
import { BookingModel } from "./bookings.model";
import {
  IBookingAttributes,
  ICreateBookingDataPayload,
  ICreateBookingRequestPayload,
} from "./bookings.types";

export const createBookingData = async (
  data: ICreateBookingRequestPayload,
  guestId: string,
) => {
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

      const booking = await BookingModel.create(
        { ...data, guestId, status: "pending" },
        { transaction: t },
      );

      // a bit artificial, but increasing the listing price after each booking, just for the sake of transaction demonstration.
      // Done atomically in SQL: `increment` only adds a fixed amount, so a literal is needed for a percentage.
      await ListingModel.update(
        { price: sequelize.literal("floor(price * 1.1)") },
        { where: { id: data.listingId }, transaction: t },
      );

      return booking;
    });

    // The listing price changed, so cached listing data is outdated
    await clearListingsCache(data.listingId);
  } catch (error) {
    throw new BookingFailedError();
  }
};
