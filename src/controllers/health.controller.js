import healthService from "../services/health.service.js";

const getHealth = (req, res) => {
    try {
        const health = healthService.getHealthStatus();

        res.status(200).json({
            success: true,
            data: health
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
};

export default {
    getHealth
};