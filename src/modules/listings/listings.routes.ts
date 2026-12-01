import { Router } from "express";
import * as listingsController from "./listings.controller";

const router = Router();

router.post("/", listingsController.createListing);
router.get("/", listingsController.getAllListings);
router.get("/:id", listingsController.getListingById);

export default router;
