
const express = require("express");
const router = express.Router();
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { saveRedirectUrl } = require("../middleware.js");

const userController = require("../controllers/users.js")

router.route("/signup")
.post(wrapAsync(userController.signup));

router.post("/login", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
        if (err) return next(err);
        if (!user) return res.status(401).json({ error: info.message || "Invalid username or password" });
        req.login(user, (err) => {
            if (err) return next(err);
            return userController.login(req, res);
        });
    })(req, res, next);
});

router.get("/current-user", (req, res) => {
    if (req.isAuthenticated()) {
        res.json({ user: { _id: req.user._id, username: req.user.username, email: req.user.email, savedListings: req.user.savedListings } });
    } else {
        res.json({ user: null });
    }
});

router.get("/logout", userController.logout);

const { isLoggedIn } = require("../middleware.js");

// Wishlist Routes
router.post("/saved/:listingId", isLoggedIn, wrapAsync(userController.toggleSave));
router.get("/saved", isLoggedIn, wrapAsync(userController.renderSaved));

// Dashboard
router.get("/dashboard", isLoggedIn, wrapAsync(userController.renderDashboard));

module.exports = router;