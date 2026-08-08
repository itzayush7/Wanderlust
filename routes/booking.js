const express = require("express");
const router = express.Router({ mergeParams: true });
const bookingController = require("../controllers/bookings");
const { isLoggedIn } = require("../middleware.js");
const wrapAsync = require("../utils/wrapAsync.js");

// All routes here start with /listings/:id/bookings

// Create checkout session
router.post("/", isLoggedIn, wrapAsync(bookingController.createBooking));

// Success callback
router.get("/:bookingId/success", isLoggedIn, wrapAsync(bookingController.bookingSuccess));

// Cancel callback
router.get("/:bookingId/cancel", isLoggedIn, wrapAsync(bookingController.bookingCancel));

module.exports = router;
