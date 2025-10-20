import { Router } from "express";
import * as messageControler from "../controllers/message.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { canDeleteMessage } from "../middlewares/messagePolicy";

const router = Router();

// حماية جميع نقاط النهاية - يجب ان يكون المسنخدم مسجل الدخول
router.use(requireAuth);

router.post("/", messageControler.createMessageUser);

// جلب جميع الرسائل
router.get("/", messageControler.getAllMessages);

// نقطة نهاية لحذف رسائل المستخدم نفسه
router.delete("/:id", canDeleteMessage, messageControler.deleteMessageUser);

export { router as MessageRouter };
