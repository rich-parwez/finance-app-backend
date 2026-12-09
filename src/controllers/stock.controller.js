import stockService from "../services/stock.service.js";

const SYMBOL_REGEX = /^[A-Z0-9.^=-]{1,15}$/;

const handleError = (res, error) => {
    console.error("Stock Controller Error:", error.message);
    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode ? error.message : "Internal Server Error"
    });
};

const getStockQuote = async (req, res) => {
    try {
        const symbol = req.params.symbol.toUpperCase().trim();
        if (!SYMBOL_REGEX.test(symbol)) {
            return res.status(400).json({ success: false, message: "Invalid stock symbol" });
        }

        const quote = await stockService.getStockQuote(symbol);
        return res.status(200).json({ success: true, symbol, data: quote });
    } catch (error) {
        return handleError(res, error);
    }
};

const getStockProfile = async (req, res) => {
    try {
        const symbol = req.params.symbol.toUpperCase().trim();
        if (!SYMBOL_REGEX.test(symbol)) {
            return res.status(400).json({ success: false, message: "Invalid stock symbol" });
        }

        const profile = await stockService.getStockProfile(symbol);
        return res.status(200).json({ success: true, symbol, data: profile });
    } catch (error) {
        return handleError(res, error);
    }
};

const searchStocks = async (req, res) => {
    try {
        const query = String(req.query.q || "").trim();
        if (!query) {
            return res.status(400).json({ success: false, message: "Search query 'q' is required" });
        }

        const results = await stockService.searchStocks(query);
        return res.status(200).json({ success: true, count: results.length, data: results });
    } catch (error) {
        return handleError(res, error);
    }
};

const getStockCandles = async (req, res) => {
    try {
        const symbol = req.params.symbol.toUpperCase().trim();
        const range = String(req.query.range || "1M").toUpperCase().trim();

        if (!SYMBOL_REGEX.test(symbol)) {
            return res.status(400).json({ success: false, message: "Invalid stock symbol" });
        }

        if (!["1D", "1W", "1M", "1Y"].includes(range)) {
            return res.status(400).json({ success: false, message: "Invalid range (use 1D, 1W, 1M, 1Y)" });
        }

        const candles = await stockService.getStockCandles(symbol, range);
        return res.status(200).json({ success: true, symbol, data: candles });
    } catch (error) {
        return handleError(res, error);
    }
};

export default {
    getStockQuote,
    getStockProfile,
    searchStocks,
    getStockCandles
};