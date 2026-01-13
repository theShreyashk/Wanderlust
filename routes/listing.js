const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const Listing = require("../models/listing.js");
const {isLoggedIn, isOwner,validateListing}  = require("../middleware.js");
const listingController = require("../controllers/listing.js");
const multer  = require('multer');
const { storage } = require("../cloudConfig.js");


const upload = multer({storage});


router
  .route("/")
  .get(wrapAsync(listingController.index)) //index route
  .post(
    isLoggedIn,
    validateListing,
     upload.single("listing[image]"),
    wrapAsync(listingController.createListing)//create route
  );


//New Route
router.get("/new",isLoggedIn,(req,res)=>{
    res.render("listings/new.ejs");
})


router
  .route("/:id")
  .get(wrapAsync(listingController.showListings)) //show route
  .put(
    isLoggedIn,
    isOwner,
    upload.single("listing[image]"),
    validateListing,
    wrapAsync(listingController.updateListing)
  )// Update Route
  .delete(
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.destroyListing)
  );//Delete Route


// Edit Route
router.get("/:id/edit",isLoggedIn,isOwner, wrapAsync(listingController.renderEditform));



module.exports=router;