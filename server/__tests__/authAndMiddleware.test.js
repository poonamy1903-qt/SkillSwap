jest.mock("../models/User", () => ({
  findOne: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
}));

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { register, login } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const makeResponse = () => ({
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
});

const makeNext = () => jest.fn();
const validUserId = "0123456789abcdef01234567";

beforeEach(() => {
  jest.clearAllMocks();
  process.env.JWT_SECRET = "test-secret";
});

describe("authController", () => {
  test("registration hashes the password and never returns passwordHash", async () => {
    User.findOne.mockResolvedValue(null);
    bcrypt.hash = jest.fn().mockResolvedValue("hashed-password");
    User.create.mockResolvedValue({
      _id: validUserId,
      name: "Skill Learner",
      email: "learner@example.com",
      passwordHash: "hashed-password",
    });

    const res = makeResponse();
    const next = makeNext();
    await register(
      {
        body: {
          name: " Skill Learner ",
          email: " Learner@Example.com ",
          password: "password123",
        },
      },
      res,
      next
    );

    expect(bcrypt.hash).toHaveBeenCalledWith("password123", 10);
    expect(User.create).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Skill Learner",
        email: "learner@example.com",
        passwordHash: "hashed-password",
      })
    );
    const responseUser = res.json.mock.calls[0][0].user;
    expect(responseUser).not.toHaveProperty("passwordHash");
    expect(res.status).toHaveBeenCalledWith(201);
    expect(next).not.toHaveBeenCalled();
  });

  test("duplicate registration email returns 409", async () => {
    User.findOne.mockResolvedValue({ _id: validUserId });
    const next = makeNext();

    await register(
      {
        body: {
          name: "Skill Learner",
          email: "learner@example.com",
          password: "password123",
        },
      },
      makeResponse(),
      next
    );

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 409 }));
    expect(User.create).not.toHaveBeenCalled();
  });

  test.each([
    [
      "unknown email",
      { select: jest.fn().mockResolvedValue(null) },
      true,
    ],
    [
      "wrong password",
      {
        select: jest.fn().mockResolvedValue({
          _id: validUserId,
          passwordHash: "stored-hash",
        }),
      },
      false,
    ],
  ])("invalid credentials (%s) return 401", async (_label, query, passwordMatches) => {
    User.findOne.mockReturnValue(query);
    bcrypt.compare = jest.fn().mockResolvedValue(passwordMatches);
    const next = makeNext();

    await login(
      { body: { email: "learner@example.com", password: "wrong-password" } },
      makeResponse(),
      next
    );

    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 401 }));
  });
});

describe("protect middleware", () => {
  const runProtect = async (authorization) => {
    const req = { headers: {} };
    if (authorization !== undefined) req.headers.authorization = authorization;
    const res = makeResponse();
    const next = makeNext();

    await protect(req, res, next);
    return { res, next };
  };

  test.each([undefined, "Basic token"])("missing token returns 401 (%s)", async (header) => {
    const { res, next } = await runProtect(header);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("invalid JWT returns 401", async () => {
    jwt.verify = jest.fn(() => {
      throw Object.assign(new Error("invalid token"), { name: "JsonWebTokenError" });
    });

    const { res, next } = await runProtect("Bearer invalid-token");
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test("expired JWT returns 401", async () => {
    jwt.verify = jest.fn(() => {
      throw Object.assign(new Error("expired token"), { name: "TokenExpiredError" });
    });

    const { res, next } = await runProtect("Bearer expired-token");
    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });
});
