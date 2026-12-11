import { Router } from "express"
import { requireAuth } from "../middleware/authMiddleware.js"
import {
  listCounsellors,
  getCounsellorById,
  getConsultationRequestById,
} from "../controllers/counsellorController.js"

const router = Router()

router.get("/", requireAuth, listCounsellors)
router.get("/requests/:id", requireAuth, getConsultationRequestById)
router.get("/:id", requireAuth, getCounsellorById)

export default router

