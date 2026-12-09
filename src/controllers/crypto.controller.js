import cryptoService from "../services/crypto.service.js";

const ALLOWED_CURRENCIES = ["usd", "idr", "eur", "sgd", "jpy"];

const getCryptoPrices = async (req, res) => {
    try {
        const ids = (req.query.ids || "bitcoin,ethereum,solana,binancecoin,ripple").toLowerCase().trim();
        const currency = (req.query.currency || "usd").toLowerCase().trim();

        if (!ALLOWED_CURRENCIES.includes(currency)) {
            return res.status(400).json({
                success: false,
                message: `Invalid currency. Allowed: ${ALLOWED_CURRENCIES.join(", ")}`
            });
        }

        if (!/^[a-z0-9,-]{1,150}$/.test(ids)) {
            return res.status(400).json({
                success: false,
                message: "Invalid crypto ids format"
            });
        }

        const coins = await cryptoService.getCryptoPrices(ids, currency);

        return res.status(200).json({
            success: true,
            currency: currency.toUpperCase(),
            count: coins.length,
            data: coins
        });
    } catch (error) {
        console.error("Crypto Controller Error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : "Internal Server Error"
        });
    }
};

export default {
    getCryptoPrices
};