import { Router } from "express";
import {login, refresh, logout} from "../controllers/auth.controller";

const router = Router();
// URL: /auth

router.post("/login", login);
router.post("/refresh", refresh);
router.get("/logout", logout);

export default router;
