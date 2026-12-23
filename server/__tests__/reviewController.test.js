jest.mock("../models/Request", () => ({
  findById: jest.fn(),
}));
jest.mock("../models/Review", () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findById: jest.fn(),
}));
jest.mock("../models/User", () => ({
  exists: jest.fn(),
}));

const Request = require("../models/Request");
const Review = require("../models/Review");
const { createReview } = require("../controllers/reviewController");

const makeResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

const makeNext = () => jest.fn();
const requestId = "0123456789abcdef01234567";
const fromUser = "1123456789abcdef01234567";
const toUser = "2123456789abcdef01234567";
const currentUser = { _id: fromUser };

const makeReviewQuery = (value) => {
  const query = {
    populate: jest.fn(() => query),
    then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
  };
  return query;
};

const makeRequest = (overrides = {}) => ({
  _id: requestId,
  fromUser,
  toUser,
  status: "completed",
  ...overrides,
});

const runCreateReview = async ({ user = currentUser, rating = 5, body = {} } = {}) => {
  Request.findById.mockResolvedValue(makeRequest());
  Review.findOne.mockResolvedValue(null);
  Review.create.mockResolvedValue({ _id: "review-id" });
  Review.findById.mockReturnValue(makeReviewQuery({ _id: "review-id" }));

  const req = {
    user,
    body: { requestId, rating, ...body },
  };
  const res = makeResponse();
  const next = makeNext();
  await createReview(req, res, next);
  return { req, res, next };
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("reviewController.createReview", () => {
  test("only allows reviews for completed requests", async () => {
    Request.findById.mockResolvedValue(makeRequest({ status: "accepted" }));
    const next = makeNext();

    await createReview(
      { user: currentUser, body: { requestId, rating: 5 } },
      makeResponse(),
      next
    );

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400 }));
    expect(Review.create).not.toHaveBeenCalled();
  });

  test("rejects non-participants with 403", async () => {
    Request.findById.mockResolvedValue(makeRequest());
    const next = makeNext();

    await createReview(
      { user: { _id: "3123456789abcdef01234567" }, body: { requestId, rating: 5 } },
      makeResponse(),
      next
    );

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));
    expect(Review.create).not.toHaveBeenCalled();
  });

  test.each([["string", "5"], ["fractional", 2.5], ["below range", 0], ["above range", 6]])(
    "rejects %s rating with 400",
    async (_label, rating) => {
      const next = makeNext();
      await createReview(
        { user: currentUser, body: { requestId, rating } },
        makeResponse(),
        next
      );

      expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400 }));
      expect(Request.findById).not.toHaveBeenCalled();
    }
  );

  test("rejects duplicate reviews with 409", async () => {
    Request.findById.mockResolvedValue(makeRequest());
    Review.findOne.mockResolvedValue({ _id: "existing-review" });
    const next = makeNext();

    await createReview(
      { user: currentUser, body: { requestId, rating: 5 } },
      makeResponse(),
      next
    );

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 409 }));
    expect(Review.create).not.toHaveBeenCalled();
  });

  test("derives reviewee from the request participant, ignoring client-supplied identity", async () => {
    const { next, res } = await runCreateReview({
      body: { reviewee: fromUser, revieweeId: fromUser },
    });

    expect(next).not.toHaveBeenCalled();
    expect(Review.create).toHaveBeenCalledWith(
      expect.objectContaining({
        reviewer: fromUser,
        reviewee: toUser,
      })
    );
    expect(Review.create.mock.calls[0][0].reviewee).not.toBe(currentUser._id);
    expect(res.status).toHaveBeenCalledWith(201);
  });
});
