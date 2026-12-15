const express = require("express");
const router = express.Router();

const {
  createBed,
  getBeds,
} = require("../controllers/bedController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");

router.use(protect);

router.get("/", authorize("Admin", "Reception"), getBeds);
router.post("/", authorize("Admin"), createBed);

module.exports = router;