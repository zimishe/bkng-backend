import { Router } from "express";
import * as bookingsController from "./bookings.controller";

const router = Router();

router.post("/", bookingsController.createBooking);

export default router;
