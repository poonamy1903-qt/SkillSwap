const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  createRequest,
  listRequests,
  getRequest,
  updateRequest,
} = require("../controllers/requestController");

const router = express.Router();

router.use(protect);
router.post("/", createRequest);
router.get("/", listRequests);
router.get("/:id", getRequest);
router.patch("/:id", updateRequest);

module.exports = router;
