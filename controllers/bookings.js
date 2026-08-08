const Booking = require("../models/booking");
const Listing = require("../models/listing");

module.exports.createBooking = async (req, res) => {
    try {
        const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
        const { id } = req.params; // Listing ID
        const { startDate, endDate } = req.body;
        
        const listing = await Listing.findById(id);
        if (!listing) {
            return res.status(404).json({ error: "Listing not found" });
        }

        const sDate = new Date(startDate);
        const eDate = new Date(endDate);
        
        if (sDate >= eDate) {
            return res.status(400).json({ error: "End date must be after start date" });
        }

        // Check availability (Overlap logic)
        const overlappingBookings = await Booking.find({
            listing: id,
            paymentStatus: 'paid',
            $or: [
                { startDate: { $lt: eDate }, endDate: { $gt: sDate } }
            ]
        });

        if (overlappingBookings.length > 0) {
            return res.status(400).json({ error: "These dates are already booked!" });
        }

        const days = (eDate - sDate) / (1000 * 60 * 60 * 24);
        const totalPrice = days * listing.price;

        // Create pending booking
        const booking = new Booking({
            user: req.user._id,
            listing: id,
            startDate: sDate,
            endDate: eDate,
            totalPrice: totalPrice,
            paymentStatus: 'pending'
        });

        await booking.save();

        // Create Stripe checkout session
        const host = req.get("host");
        const protocol = req.protocol;
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: [
                {
                    price_data: {
                        currency: "inr",
                        product_data: {
                            name: listing.title,
                            description: `Booking from ${sDate.toDateString()} to ${eDate.toDateString()}`,
                        },
                        unit_amount: totalPrice * 100, // in paise
                    },
                    quantity: 1,
                },
            ],
            mode: "payment",
            success_url: `${protocol}://${host}/api/listings/${id}/bookings/${booking._id}/success`,
            cancel_url: `${protocol}://${host}/api/listings/${id}/bookings/${booking._id}/cancel`,
        });

        // Return session url as JSON
        res.json({ url: session.url });

    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "Failed to create booking or process payment." });
    }
};

module.exports.bookingSuccess = async (req, res) => {
    const { id, bookingId } = req.params;
    const booking = await Booking.findById(bookingId);
    
    if (booking) {
        booking.paymentStatus = 'paid';
        await booking.save();
    }
    
    const clientUrl = process.env.NODE_ENV === "production" ? "" : "http://localhost:5173";
    res.redirect(`${clientUrl}/listings/${id}?booking=success`);
};

module.exports.bookingCancel = async (req, res) => {
    const { id, bookingId } = req.params;
    const booking = await Booking.findById(bookingId);
    
    if (booking) {
        booking.paymentStatus = 'failed';
        await booking.save();
    }
    
    const clientUrl = process.env.NODE_ENV === "production" ? "" : "http://localhost:5173";
    res.redirect(`${clientUrl}/listings/${id}?booking=cancel`);
};
