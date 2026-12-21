import express from "express";
import protect from "../middleware/authMiddleware.js";

import {
  getLeads,
  getLead,
  createLead,
  updateLead,
  deleteLead,
  addFollowUp,
  getDashboard
} from "../controllers/leadController.js";

const router = express.Router();

router.use(protect);

router.get("/dashboard", getDashboard);
router.get("/", getLeads);
router.post("/", createLead);
router.get("/:id", getLead);
router.put("/:id", updateLead);
router.delete("/:id", deleteLead);
router.post("/:id/followups", addFollowUp);

export default router;
