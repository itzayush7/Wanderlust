const Listing = require("../models/listing");
const NodeGeocoder = require('node-geocoder');

const options = {
  provider: 'openstreetmap'
};
const geocoder = NodeGeocoder(options);

module.exports.index = async (req, res) => {
    const { q, category } = req.query;
    let queryObj = {};

    if (q) {
        queryObj.$or = [
            { title: { $regex: q, $options: "i" } },
            { location: { $regex: q, $options: "i" } },
            { country: { $regex: q, $options: "i" } }
        ];
    }

    if (category && category !== "Trending") {
        queryObj.$or = [
            { title: { $regex: category, $options: "i" } },
            { description: { $regex: category, $options: "i" } }
        ];
    }

    const allListings = await Listing.find(queryObj);
    res.json(allListings);
};

module.exports.renderNewForm = (req, res) => {
    res.json({ message: "Use React frontend form" });
};

module.exports.showListing = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate({
      path: "reviews",
      populate: {
       path: "author",
      },
    })
    .populate("owner");
    if(!listing) {
      return res.status(404).json({ error: "Listing you requested doesn't exist!" });
    }
    res.json(listing);
};

module.exports.createListing = async (req, res, next) => { 
  let url = req.file ? req.file.path : "";
  let filename = req.file ? req.file.filename : "";

  const geoData = await geocoder.geocode(req.body.listing.location);

  const newListing = new Listing(req.body.listing);
  newListing.owner = req.user._id;
  newListing.image = {url, filename};

  if (geoData.length > 0) {
      newListing.geometry = {
          type: "Point",
          coordinates: [geoData[0].longitude, geoData[0].latitude]
      };
  } else {
      newListing.geometry = { type: "Point", coordinates: [77.2090, 28.6139] }; // Default to New Delhi
  }
  await newListing.save();
  res.json({ success: true, listing: newListing });
};

module.exports.updateListing = async (req, res) => {
    let {id} =  req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing }, { new: true });
    
    const geoData = await geocoder.geocode(req.body.listing.location);
    if (geoData.length > 0) {
        listing.geometry = {
            type: "Point",
            coordinates: [geoData[0].longitude, geoData[0].latitude]
        };
    }

    if (typeof req.file !== "undefined") {
      let url = req.file.path;
      let filename = req.file.filename;
      listing.image = {url, filename};
    }
    await listing.save();
    res.json({ success: true, listing });
};

module.exports.renderEditForm = async(req, res) => {
    res.json({ message: "Use React frontend form" });
};

module.exports.deleteListing = async (req, res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    res.json({ success: true, message: "Listing deleted successfully!" });
};