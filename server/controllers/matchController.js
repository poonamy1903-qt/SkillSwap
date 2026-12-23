const Review = require("../models/Review");
const User = require("../models/User");
const { findMatches } = require("../services/matchingService");

const getMatches = async (req, res, next) => {
  try {
    const candidates = await User.find({ _id: { $ne: req.user._id } }).select(
      "-passwordHash"
    );
    const matches = findMatches(req.user, candidates);

    const candidateIds = matches.map(({ candidate }) => candidate._id);
    const reviewStats =
      candidateIds.length > 0
        ? await Review.aggregate([
            { $match: { reviewee: { $in: candidateIds } } },
            {
              $group: {
                _id: "$reviewee",
                averageRating: { $avg: "$rating" },
                totalReviews: { $sum: 1 },
              },
            },
          ])
        : [];
    const statsByUserId = new Map(
      reviewStats.map((stats) => [stats._id.toString(), stats])
    );

    return res.status(200).json({
      matches: matches.map(({ candidate, ...compatibility }) => {
        const stats = statsByUserId.get(candidate._id.toString());
        return {
          candidate: {
            _id: candidate._id,
            name: candidate.name,
            email: candidate.email,
            bio: candidate.bio || "",
            teachSkills: candidate.teachSkills || [],
            learnSkills: candidate.learnSkills || [],
            createdAt: candidate.createdAt,
            updatedAt: candidate.updatedAt,
          },
          ...compatibility,
          averageRating: stats ? Number(stats.averageRating.toFixed(1)) : 0,
          totalReviews: stats ? stats.totalReviews : 0,
        };
      }),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getMatches };
