import { Router } from "express";
import * as listingsController from "./listings.controller";

const router = Router();

router.post("/", listingsController.createListing);

export default router;
