type IBookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface ICreateBookingRequestPayload {
  listingId: string;
  // date-only strings in YYYY-MM-DD format
  checkIn: string;
  checkOut: string;
  guestsCount: number;
}

export interface ICreateBookingDataPayload extends ICreateBookingRequestPayload {
  guestId: string;
  status: IBookingStatus;
}

export interface IBookingAttributes extends ICreateBookingDataPayload {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}
