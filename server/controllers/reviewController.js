const mongoose = require("mongoose");
const Request = require("../models/Request");
const Review = require("../models/Review");
const User = require("../models/User");
const { isValidObjectId, createHttpError } = require("../utils/validators");

const createReview = async (req, res, next) => {
  try {
    const { requestId, rating, comment } = req.body || {};

    if (!requestId || !isValidObjectId(requestId)) {
      throw createHttpError("A valid requestId is required.", 400);
    }

    if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw createHttpError("Rating must be an integer between 1 and 5.", 400);
    }

    const cleanComment = typeof comment === "string" ? comment.trim() : "";
    if (comment !== undefined && typeof comment !== "string") {
      throw createHttpError("Comment must be a string.", 400);
    }
    if (cleanComment.length > 1000) {
      throw createHttpError("Comment must be 1000 characters or fewer.", 400);
    }

    const exchangeRequest = await Request.findById(requestId);
    if (!exchangeRequest) {
      throw createHttpError("Exchange request not found.", 404);
    }

    if (exchangeRequest.status !== "completed") {
      throw createHttpError("Reviews can only be submitted for completed exchanges.", 400);
    }

    const currentUserId = req.user._id.toString();
    const fromUserId = exchangeRequest.fromUser.toString();
    const toUserId = exchangeRequest.toUser.toString();

    if (currentUserId !== fromUserId && currentUserId !== toUserId) {
      throw createHttpError("Only participants of this exchange can submit a review.", 403);
    }

    // Derive reviewee on the server so self-review or targeting a non-participant is impossible
    const revieweeId = currentUserId === fromUserId ? toUserId : fromUserId;
    if (revieweeId === currentUserId) {
      throw createHttpError("You cannot review yourself.", 400);
    }

    const existingReview = await Review.findOne({
      request: exchangeRequest._id,
      reviewer: req.user._id,
    });

    if (existingReview) {
      throw createHttpError("You have already reviewed this exchange.", 409);
    }

    const review = await Review.create({
      request: exchangeRequest._id,
      reviewer: req.user._id,
      reviewee: revieweeId,
      rating,
      comment: cleanComment,
    });

    const populated = await Review.findById(review._id)
      .populate("reviewer", "name email")
      .populate("reviewee", "name email")
      .populate("request", "offeredSkill wantedSkill status");

    return res.status(201).json({ review: populated });
  } catch (error) {
    return next(error);
  }
};

const getUserReviews = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!isValidObjectId(userId)) {
      throw createHttpError("Invalid userId.", 400);
    }

    const userExists = await User.exists({ _id: userId });
    if (!userExists) {
      throw createHttpError("User not found.", 404);
    }

    const reviews = await Review.find({ reviewee: userId })
      .populate("reviewer", "name email")
      .populate("request", "offeredSkill wantedSkill status")
      .sort({ createdAt: -1 });

    const stats = await Review.aggregate([
      { $match: { reviewee: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: "$reviewee",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const summary =
      stats.length > 0
        ? {
            averageRating: Number(stats[0].averageRating.toFixed(1)),
            totalReviews: stats[0].totalReviews,
          }
        : { averageRating: 0, totalReviews: 0 };

    return res.status(200).json({
      reviews,
      summary,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createReview,
  getUserReviews,
};
