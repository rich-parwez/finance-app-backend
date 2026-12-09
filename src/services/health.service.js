const getHealthStatus = () => {
    return {
        status: "OK",
        service: "Tickr API",
        message: "All systems operational",
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    };
};

export default {
    getHealthStatus
};