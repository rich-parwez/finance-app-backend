import newsService from "../services/news.service.js";

const ALLOWED_CATEGORIES = ["general", "forex", "crypto", "merger"];

const getMarketNews = async (req, res) => {
    try {
        const category = (req.query.category || "general").toLowerCase().trim();
        const limit = parseInt(req.query.limit, 10) || 15;

        if (!ALLOWED_CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                message: `Invalid category. Allowed categories: ${ALLOWED_CATEGORIES.join(", ")}`
            });
        }

        if (limit < 1 || limit > 50) {
            return res.status(400).json({
                success: false,
                message: "Limit must be between 1 and 50"
            });
        }

        const news = await newsService.getMarketNews(category, limit);

        return res.status(200).json({
            success: true,
            category,
            count: news.length,
            data: news
        });
    } catch (error) {
        console.error("News Controller Error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Internal Server Error"
        });
    }
};

export default {
    getMarketNews
};