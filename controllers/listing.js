const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken});

module.exports.index = async (req, res) => {
  const allListings = await Listing.find({});
  res.render("listings/index.ejs", { allListings });
};


module.exports.showListings = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
  .populate({path:"reviews",populate:{path:"author"}
  })
  .populate("owner");
  console.log(listing);
  
  if(!listing){
    req.flash("error","Listing you requested for does not exist!");
    res.redirect("/listings");
  }else{
    console.log(listing);
  res.render("listings/show.ejs",{listing});
  }
};

module.exports.createListing =async (req, res,next) => {
 let response= await geocodingClient
 .forwardGeocode({
  query: req.body.listing.location,
  limit: 1,
}).send();

//longest form
//   let { title, description, image, price, country, location } = req.body;
//   let newListing = new Listing({
//     title: title,
//     description: description,
//     image: image,
//     price: price,
//     country: country,
//     location: location,
//   });

//shortest form

let url=req.file.path;
let filename= req.file.filename;

const newListing = new Listing(req.body.listing);
newListing.owner = req.user._id;
newListing.image = {url,filename};

newListing.geometry = response.body.features[0].geometry;

let savedListing = await newListing.save();
console.log(savedListing);
  req.flash("success","new Listing Created!");
  res.redirect("/listings");
}


module.exports.renderEditform = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
   if(!listing){
    req.flash("error","Listing you requested for does not exist!");
    res.redirect("/listings");
  }
  let originalImageUrl = listing.image.url;
originalImageUrl.replace("/upload", "/upload/c_fill,h_300,w_250/e_blur:300");
res.render("listings/edit.ejs", { listing ,originalImageUrl});

  
}

module.exports.updateListing = async (req, res) => {
let { id } = req.params;
let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
 
  if(typeof req.file !== "undefined"){
 let url = req.file.path;
 let filename = req.file.filename;
 listing.image ={url,filename};
 await listing.save();
  }
  req.flash("success","Listing Updated!");
  res.redirect(`/listings/${id}`);

//   res.redirect(`/listings/${id}`);  SHOW REDIRECT
}

module.exports.destroyListing =  async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash("success","Listing Deleted");
  res.redirect("/listings");
}