const express = require("express");
const router = express.Router();

const {
  createWard,
  getWards,
} = require("../controllers/wardController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.use(protect);

router.get("/", authorize("Admin", "Reception"), getWards);
router.post("/", authorize("Admin"), createWard);

module.exports = router;