jest.mock("../models/Request", () => ({
  findById: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
}));
jest.mock("../models/User", () => ({
  findById: jest.fn(),
}));

const Request = require("../models/Request");
const User = require("../models/User");
const {
  createRequest,
  listRequests,
  getRequest,
  updateRequest,
} = require("../controllers/requestController");

const makeResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

const makeQuery = (value) => {
  const query = {
    populate: jest.fn(() => query),
    sort: jest.fn(() => query),
    then: (resolve, reject) => Promise.resolve(value).then(resolve, reject),
  };
  return query;
};

const makeNext = () => jest.fn();
const receiverId = "0123456789abcdef01234567";

beforeEach(() => {
  jest.clearAllMocks();
});

describe("requestController", () => {
  test("creates normalized compatible requests and rejects normalized duplicates", async () => {
    const sender = {
      _id: "sender",
      teachSkills: [" Java Script "],
      learnSkills: [" SQL "],
    };
    const receiver = {
      _id: receiverId,
      teachSkills: [" sql "],
      learnSkills: [],
    };
    User.findById.mockReturnValue({ select: jest.fn().mockResolvedValue(receiver) });
    Request.find.mockResolvedValue([
      { offeredSkill: " java   script ", wantedSkill: "SQL" },
    ]);

    const req = {
      user: sender,
      body: {
        toUser: receiverId,
        offeredSkill: " Java   Script ",
        wantedSkill: "sql",
      },
    };
    const res = makeResponse();
    const next = makeNext();

    await createRequest(req, res, next);

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 409 })
    );
    expect(Request.create).not.toHaveBeenCalled();
  });

  test("rejects request detail access for non-participants", async () => {
    Request.findById.mockResolvedValue({
      _id: "request",
      fromUser: "sender",
      toUser: "receiver",
    });

    const next = makeNext();
    await getRequest(
      { params: { id: "0123456789abcdef01234567" }, user: { _id: "outsider" } },
      makeResponse(),
      next
    );

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 403 }));
  });

  test("rejects arbitrary updates and limits pending decisions to the receiver", async () => {
    const invalidNext = makeNext();
    await updateRequest(
      {
        params: { id: "0123456789abcdef01234567" },
        body: { action: "set_status", status: "accepted" },
        user: { _id: "receiver" },
      },
      makeResponse(),
      invalidNext
    );
    expect(invalidNext).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 400 })
    );

    const exchangeRequest = {
      _id: "request",
      fromUser: "sender",
      toUser: "receiver",
      status: "pending",
      save: jest.fn(),
    };
    Request.findById.mockResolvedValue(exchangeRequest);
    const senderNext = makeNext();

    await updateRequest(
      {
        params: { id: "0123456789abcdef01234567" },
        body: { action: "accept" },
        user: { _id: "sender" },
      },
      makeResponse(),
      senderNext
    );

    expect(senderNext).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 403 })
    );
    expect(exchangeRequest.save).not.toHaveBeenCalled();
  });

  test("only the other participant can confirm a proposed completion", async () => {
    const exchangeRequest = {
      _id: "request",
      fromUser: "sender",
      toUser: "receiver",
      status: "accepted",
      completionProposedBy: "sender",
      completionConfirmedBy: null,
      save: jest.fn().mockResolvedValue(undefined),
    };
    Request.findById
      .mockResolvedValueOnce(exchangeRequest)
      .mockReturnValueOnce(makeQuery(exchangeRequest));

    const res = makeResponse();
    const next = makeNext();
    await updateRequest(
      {
        params: { id: "0123456789abcdef01234567" },
        body: { action: "confirm_complete", status: "pending" },
        user: { _id: "receiver" },
      },
      res,
      next
    );

    expect(next).not.toHaveBeenCalled();
    expect(exchangeRequest.completionConfirmedBy).toBe("receiver");
    expect(exchangeRequest.status).toBe("completed");
    expect(exchangeRequest.save).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test("applies incoming and outgoing list filters to the authenticated user", async () => {
    Request.find.mockReturnValue(makeQuery([]));

    await listRequests(
      {
        user: { _id: "user" },
        query: { type: "incoming", status: "pending" },
      },
      makeResponse(),
      makeNext()
    );

    expect(Request.find).toHaveBeenCalledWith({
      $or: [{ toUser: "user" }],
      status: "pending",
    });
  });
});
