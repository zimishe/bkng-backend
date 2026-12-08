type IBookingStatus = "pending" | "confirmed" | "cancelled" | "completed";

export interface ICreateBookingRequestPayload {
  listingId: string;
  checkIn: Date;
  checkOut: Date;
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
