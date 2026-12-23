const Request = require("../models/Request");
const User = require("../models/User");
const {
  cleanSkillLabel,
  normalizeSkill,
} = require("../utils/skillUtils");
const { isValidObjectId, createHttpError } = require("../utils/validators");

const SAFE_USER_FIELDS = "name email bio teachSkills learnSkills createdAt updatedAt";

const hasSkill = (skills, normalizedSkill) =>
  Array.isArray(skills) &&
  skills.some((skill) => normalizeSkill(skill) === normalizedSkill);

const getReferenceId = (reference) =>
  reference && reference._id ? reference._id : reference;

const hasParticipant = (exchangeRequest, userId) =>
  getReferenceId(exchangeRequest.fromUser).toString() === userId.toString() ||
  getReferenceId(exchangeRequest.toUser).toString() === userId.toString();

const populateParticipants = (query) =>
  query
    .populate("fromUser", SAFE_USER_FIELDS)
    .populate("toUser", SAFE_USER_FIELDS);

const createRequest = async (req, res, next) => {
  try {
    const {
      toUser: toUserId,
      offeredSkill,
      wantedSkill,
      message = "",
    } = req.body || {};

    if (!toUserId || !isValidObjectId(toUserId)) {
      throw createHttpError("A valid toUser is required.", 400);
    }
    if (toUserId.toString() === req.user._id.toString()) {
      throw createHttpError("You cannot send a request to yourself.", 400);
    }
    if (typeof offeredSkill !== "string" || !normalizeSkill(offeredSkill)) {
      throw createHttpError("A valid offeredSkill is required.", 400);
    }
    if (typeof wantedSkill !== "string" || !normalizeSkill(wantedSkill)) {
      throw createHttpError("A valid wantedSkill is required.", 400);
    }
    if (typeof message !== "string" || message.length > 500) {
      throw createHttpError("Message must be a string of 500 characters or fewer.", 400);
    }

    const receiver = await User.findById(toUserId).select("-passwordHash");
    if (!receiver) {
      throw createHttpError("Recipient not found.", 404);
    }

    const normalizedOfferedSkill = normalizeSkill(offeredSkill);
    const normalizedWantedSkill = normalizeSkill(wantedSkill);

    if (!hasSkill(req.user.teachSkills, normalizedOfferedSkill)) {
      throw createHttpError("You can only offer a skill you teach.", 400);
    }
    if (!hasSkill(receiver.teachSkills, normalizedWantedSkill)) {
      throw createHttpError("You can only request a skill the recipient teaches.", 400);
    }

    const hasCompatibility =
      hasSkill(req.user.learnSkills, normalizedWantedSkill) ||
      hasSkill(receiver.learnSkills, normalizedOfferedSkill);
    if (!hasCompatibility) {
      throw createHttpError("The selected skills do not form a compatible exchange.", 400);
    }

    const pendingRequests = await Request.find({
      fromUser: req.user._id,
      toUser: receiver._id,
      status: "pending",
    });
    const duplicate = pendingRequests.some(
      (pendingRequest) =>
        normalizeSkill(pendingRequest.offeredSkill) === normalizedOfferedSkill &&
        normalizeSkill(pendingRequest.wantedSkill) === normalizedWantedSkill
    );
    if (duplicate) {
      throw createHttpError("A matching pending request already exists.", 409);
    }

    const exchangeRequest = await Request.create({
      fromUser: req.user._id,
      toUser: receiver._id,
      offeredSkill: cleanSkillLabel(offeredSkill),
      wantedSkill: cleanSkillLabel(wantedSkill),
      message: message.trim(),
    });

    const populated = await populateParticipants(
      Request.findById(exchangeRequest._id)
    );
    return res.status(201).json({ request: populated });
  } catch (error) {
    return next(error);
  }
};

const listRequests = async (req, res, next) => {
  try {
    const { status, type } = req.query;
    const filter = {
      $or: [{ fromUser: req.user._id }, { toUser: req.user._id }],
    };

    if (status !== undefined) {
      if (!["pending", "accepted", "rejected", "completed"].includes(status)) {
        throw createHttpError("Invalid request status filter.", 400);
      }
      filter.status = status;
    }

    if (type !== undefined) {
      if (type === "incoming") {
        filter.$or = [{ toUser: req.user._id }];
      } else if (type === "outgoing") {
        filter.$or = [{ fromUser: req.user._id }];
      } else {
        throw createHttpError("Type must be incoming or outgoing.", 400);
      }
    }

    const requests = await populateParticipants(
      Request.find(filter).sort({ createdAt: -1 })
    );
    return res.status(200).json({ requests });
  } catch (error) {
    return next(error);
  }
};

const getRequest = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      throw createHttpError("Invalid request id.", 400);
    }

    const exchangeRequest = await Request.findById(req.params.id);
    if (!exchangeRequest) {
      throw createHttpError("Request not found.", 404);
    }
    if (!hasParticipant(exchangeRequest, req.user._id)) {
      throw createHttpError("Only request participants may view it.", 403);
    }

    const populated = await populateParticipants(
      Request.findById(exchangeRequest._id)
    );
    return res.status(200).json({ request: populated });
  } catch (error) {
    return next(error);
  }
};

const updateRequest = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      throw createHttpError("Invalid request id.", 400);
    }

    const { action } = req.body || {};
    if (
      !["accept", "reject", "propose_complete", "confirm_complete"].includes(action)
    ) {
      throw createHttpError("A valid request action is required.", 400);
    }

    const exchangeRequest = await Request.findById(req.params.id);
    if (!exchangeRequest) {
      throw createHttpError("Request not found.", 404);
    }

    const currentUserId = req.user._id.toString();
    const fromUserId = exchangeRequest.fromUser.toString();
    const toUserId = exchangeRequest.toUser.toString();
    const isSender = currentUserId === fromUserId;
    const isReceiver = currentUserId === toUserId;
    if (!isSender && !isReceiver) {
      throw createHttpError("Only request participants may update it.", 403);
    }

    if (action === "accept" || action === "reject") {
      if (!isReceiver) {
        throw createHttpError("Only the recipient may accept or reject a request.", 403);
      }
      if (exchangeRequest.status !== "pending") {
        throw createHttpError("Only pending requests can be accepted or rejected.", 400);
      }
      exchangeRequest.status = action === "accept" ? "accepted" : "rejected";
    } else if (action === "propose_complete") {
      if (exchangeRequest.status !== "accepted") {
        throw createHttpError("Only accepted requests can propose completion.", 400);
      }
      if (exchangeRequest.completionProposedBy !== null) {
        throw createHttpError("Completion has already been proposed.", 400);
      }
      exchangeRequest.completionProposedBy = req.user._id;
    } else {
      if (exchangeRequest.status !== "accepted") {
        throw createHttpError("Only accepted requests can confirm completion.", 400);
      }
      if (exchangeRequest.completionProposedBy === null) {
        throw createHttpError("Completion must be proposed before it can be confirmed.", 400);
      }
      if (exchangeRequest.completionProposedBy.toString() === currentUserId) {
        throw createHttpError("Only the other participant may confirm completion.", 403);
      }
      exchangeRequest.completionConfirmedBy = req.user._id;
      exchangeRequest.status = "completed";
    }

    await exchangeRequest.save();
    const populated = await populateParticipants(
      Request.findById(exchangeRequest._id)
    );
    return res.status(200).json({ request: populated });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  createRequest,
  listRequests,
  getRequest,
  updateRequest,
};
