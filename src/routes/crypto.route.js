import express from "express";
import cryptoController from "../controllers/crypto.controller.js";

const router = express.Router();

router.get("/", cryptoController.getCryptoPrices);

export default router;