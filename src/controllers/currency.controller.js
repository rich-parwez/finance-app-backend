import currencyService from "../services/currency.service.js";

const convertCurrency = async (req, res) => {
    try {
        const from = (req.query.from || "USD").toUpperCase().trim();
        const to = (req.query.to || "IDR").toUpperCase().trim();
        const amount = parseFloat(req.query.amount) || 1;

        if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
            return res.status(400).json({
                success: false,
                message: "Currency codes must be 3-letter ISO codes (e.g., USD, IDR, EUR)"
            });
        }

        if (amount <= 0 || Number.isNaN(amount)) {
            return res.status(400).json({
                success: false,
                message: "Amount must be greater than 0"
            });
        }

        const conversion = await currencyService.convertCurrency(from, to, amount);

        return res.status(200).json({
            success: true,
            data: conversion
        });
    } catch (error) {
        console.error("Currency Controller Error:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode ? error.message : "Internal Server Error"
        });
    }
};

export default {
    convertCurrency
};