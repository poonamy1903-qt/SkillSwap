const express = require("express");
const { createReview, getUserReviews } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Mounted at /api in app.js
router.post("/reviews", protect, createReview);
router.get("/users/:userId/reviews", protect, getUserReviews);

module.exports = router;
