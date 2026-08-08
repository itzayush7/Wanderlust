const User = require("../models/user.js");


module.exports.renderSignupForm = (req, res) => {
    res.json({ message: "Use React frontend form" });
};

module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password);
        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }
            res.json({ success: true, user: { _id: req.user._id, username: req.user.username, email: req.user.email } });
        });
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
};

module.exports.renderLoginForm = (req, res) => {
    res.json({ message: "Use React frontend form" });
};

module.exports.login = async (req, res) => {
    res.json({ 
        success: true, 
        message: "Welcome back!", 
        user: { _id: req.user._id, username: req.user.username, email: req.user.email } 
    });
};

module.exports.logout = (req, res, next) => {
    req.logOut((err) => {
        if (err) {
            return next(err);
        }
        res.json({ success: true, message: "You are logged out!" });
    });
};

// Wishlist Logic
module.exports.toggleSave = async (req, res) => {
    const { listingId } = req.params;
    const user = await User.findById(req.user._id);
    
    if (user.savedListings.includes(listingId)) {
        user.savedListings.pull(listingId);
    } else {
        user.savedListings.push(listingId);
    }
    await user.save();
    res.json({ success: true, savedListings: user.savedListings });
};

module.exports.renderSaved = async (req, res) => {
    const user = await User.findById(req.user._id).populate('savedListings');
    res.json(user.savedListings);
};

// Host Dashboard Logic
module.exports.renderDashboard = async (req, res) => {
    const Listing = require("../models/listing.js");
    const Booking = require("../models/booking.js");
    
    const hostListings = await Listing.find({ owner: req.user._id });
    const listingIds = hostListings.map(l => l._id);
    
    const hostBookings = await Booking.find({ listing: { $in: listingIds } }).populate('user').populate('listing');
    
    let totalEarnings = 0;
    hostBookings.forEach(b => {
        if (b.paymentStatus === 'paid') totalEarnings += b.totalPrice;
    });
    
    res.json({ hostListings, hostBookings, totalEarnings });
};