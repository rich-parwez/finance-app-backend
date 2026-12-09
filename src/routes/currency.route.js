import express, { Router } from "express";
import currencyController from "../controllers/currency.controller.js";

const router = express.Router();

router.get("/convert", currencyController.convertCurrency);

export default router;