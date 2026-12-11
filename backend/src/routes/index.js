import { Router } from "express"
import healthRoutes from "./healthRoutes.js"
import chatRoutes from "./chatRoutes.js"
import contactRoutes from "./contactRoutes.js"
import counsellorRoutes from "./counsellorRoutes.js"

const router = Router()

router.use("/health", healthRoutes)
router.use("/chat", chatRoutes)
router.use("/contact", contactRoutes)
router.use("/counsellors", counsellorRoutes)

export default router

