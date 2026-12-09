import express from "express";
import stockController from "../controllers/stock.controller.js";

const router = express.Router();

router.get("/search", stockController.searchStocks);
router.get("/:symbol/profile", stockController.getStockProfile);
router.get("/:symbol/candles", stockController.getStockCandles);
router.get("/:symbol", stockController.getStockQuote);

export default router;