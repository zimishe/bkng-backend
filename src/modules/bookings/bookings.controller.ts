import { Request, Response } from "express";
import * as bookingsService from "./bookings.service";
import { ICreateBookingRequestPayload } from "./bookings.types";
import { getUserId } from "../../common/utils/auth";

export const createBooking = async (
  req: Request<{}, {}, ICreateBookingRequestPayload>,
  res: Response,
) => {
  const { listingId, checkIn, checkOut, guestsCount } = req.body;

  await bookingsService.createBookingData(
    { listingId, checkIn, checkOut, guestsCount },
    getUserId(req),
  );

  res.status(201).json({ message: "Booking created successfully!" });
};
