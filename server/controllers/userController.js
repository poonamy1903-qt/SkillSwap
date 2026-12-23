const User = require("../models/User");
const Review = require("../models/Review");
const { sanitizeSkills } = require("../utils/skillUtils");
const { createHttpError } = require("../utils/validators");
const { formatUser } = require("./authController");

const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-passwordHash");
    if (!user) {
      throw createHttpError("User not found.", 404);
    }

    const stats = await Review.aggregate([
      { $match: { reviewee: user._id } },
      {
        $group: {
          _id: "$reviewee",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    const reviewSummary =
      stats.length > 0
        ? {
            averageRating: Number(stats[0].averageRating.toFixed(1)),
            totalReviews: stats[0].totalReviews,
          }
        : { averageRating: 0, totalReviews: 0 };

    return res.status(200).json({
      user: formatUser(user),
      reviewSummary,
    });
  } catch (error) {
    return next(error);
  }
};

const updateMe = async (req, res, next) => {
  try {
    const { name, bio, teachSkills, learnSkills } = req.body || {};
    const updates = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        throw createHttpError("Name cannot be empty.", 400);
      }
      if (name.trim().length > 80) {
        throw createHttpError("Name must be 80 characters or fewer.", 400);
      }
      updates.name = name.trim();
    }

    if (bio !== undefined) {
      if (typeof bio !== "string") {
        throw createHttpError("Bio must be a string.", 400);
      }
      if (bio.trim().length > 400) {
        throw createHttpError("Bio must be 400 characters or fewer.", 400);
      }
      updates.bio = bio.trim();
    }

    if (teachSkills !== undefined) {
      updates.teachSkills = sanitizeSkills(teachSkills, "teachSkills");
    }

    if (learnSkills !== undefined) {
      updates.learnSkills = sanitizeSkills(learnSkills, "learnSkills");
    }

    if (Object.keys(updates).length === 0) {
      throw createHttpError("No valid profile fields provided for update.", 400);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-passwordHash");

    if (!updatedUser) {
      throw createHttpError("User not found.", 404);
    }

    return res.status(200).json({
      user: formatUser(updatedUser),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getMe,
  updateMe,
};
