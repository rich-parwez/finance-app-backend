import feedbackService from "../services/feedback.service.js";

const VALID_CATEGORIES = ["suggestion", "bug", "data", "other"];

const submitFeedback = async (req, res) => {
    try {
        const category = String(req.body?.category || "suggestion").toLowerCase().trim();
        const message = String(req.body?.message || "").trim();
        const email = String(req.body?.email || "").trim();
        const page = String(req.body?.page || "").trim();

        if (!message || message.length < 5) {
            return res.status(400).json({
                success: false,
                message: "Please write at least 5 characters for your feedback."
            });
        }

        if (message.length > 1500) {
            return res.status(400).json({
                success: false,
                message: "Feedback message is too long (max 1500 characters)."
            });
        }

        const safeCategory = VALID_CATEGORIES.includes(category) ? category : "other";

        await feedbackService.sendFeedbackEmail({
            category: safeCategory,
            message,
            email: email.slice(0, 120),
            page: page.slice(0, 40)
        });

        return res.status(200).json({
            success: true,
            message: "Thank you! Your feedback has been delivered."
        });
    } catch (error) {
        console.error("Feedback Controller Error:", error.message);
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : "Internal Server Error"
        });
    }
};

export default {
    submitFeedback
}; 