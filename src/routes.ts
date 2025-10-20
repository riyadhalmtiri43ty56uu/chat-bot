import { Router } from "express";
import { UserRouter } from "./routes/user.routes";
import { AuthRouter } from "./routes/auth.routes";
import { MessageRouter } from "./routes/message.routes";

const router = Router();

router.use("/user", UserRouter);
router.use("/auth", AuthRouter);
router.use("/messages", MessageRouter);

export { router as baseRouter };
