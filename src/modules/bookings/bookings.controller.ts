import { Request, Response } from "express";
import * as bookingsService from "./bookings.service";
import { ICreateBookingRequestPayload } from "./bookings.types";

export const createBooking = async (
  req: Request<{}, {}, ICreateBookingRequestPayload>,
  res: Response,
) => {
  if (!req.user) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  // possibly move passing status and guestId to the service layer
  await bookingsService.createBookingData({
    ...req.body,
    status: "pending",
    guestId: req.user?.getDataValue("id"),
  });

  res.status(201).json({ message: "Booking created successfully!" });
};
