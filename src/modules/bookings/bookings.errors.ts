import { AppError } from "../../common/errors/app-error";

export class BookingFailedError extends AppError {
  readonly statusCode = 400;

  constructor() {
    super("Booking failed");
  }
}
