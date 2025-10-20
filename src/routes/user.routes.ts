import { Router } from "express";
import * as user from "../controllers/user.controller";

const router = Router();

// router.post("/", user.create);

export { router as UserRouter };
