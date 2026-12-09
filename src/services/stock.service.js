const FINNHUB_BASE = "https://finnhub.io/api/v1";

const fetchFinnhub = async (path, params = {}) => {
    const apiKey = process.env.FINNHUB_API_KEY;

    if (!apiKey) {
        const error = new Error("Finnhub API key is not configured");
        error.statusCode = 500;
        throw error;
    }

    const url = new URL(`${FINNHUB_BASE}${path}`);
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            url.searchParams.set(key, String(value));
        }
    });

    const response = await fetch(url, {
        headers: {
            "X-Finnhub-Token": apiKey
        }
    });

    if (response.status === 429) {
        const error = new Error("Finnhub rate limit reached");
        error.statusCode = 429;
        throw error;
    }

    if (!response.ok) {
        const error = new Error("Failed to fetch data from Finnhub");
        error.statusCode = 502;
        throw error;
    }

    return response.json();
};

const getStockQuote = async (symbol) => {
    const data = await fetchFinnhub("/quote", { symbol });

    if (data.c === 0 && data.t === 0) {
        const error = new Error(`Stock symbol '${symbol}' not found`);
        error.statusCode = 404;
        throw error;
    }

    return {
        currentPrice: data.c,
        change: data.d,
        percentChange: data.dp,
        high: data.h,
        low: data.l,
        open: data.o,
        previousClose: data.pc,
        timestamp: data.t
    };
};

const getStockProfile = async (symbol) => {
    const data = await fetchFinnhub("/stock/profile2", { symbol });

    if (!data || !data.name) {
        const error = new Error(`Company profile for '${symbol}' not found`);
        error.statusCode = 404;
        throw error;
    }

    return {
        symbol,
        name: data.name,
        exchange: data.exchange || "",
        industry: data.finnhubIndustry || "",
        logo: data.logo || "",
        weburl: data.weburl || "",
        currency: data.currency || "USD",
        ipo: data.ipo || "",
        marketCap: typeof data.marketCapitalization === "number"
            ? data.marketCapitalization * 1_000_000
            : null,
        shareOutstanding: typeof data.shareOutstanding === "number"
            ? data.shareOutstanding * 1_000_000
            : null,
        country: data.country || ""
    };
};

const searchStocks = async (query) => {
    const data = await fetchFinnhub("/search", { q: query });
    const rows = Array.isArray(data?.result) ? data.result : [];

    return rows
        .filter((row) => row && row.symbol && row.description)
        .slice(0, 10)
        .map((row) => ({
            symbol: String(row.symbol),
            description: String(row.description),
            type: String(row.type || "")
        }));
};

const getStockCandles = async (symbol, range = "1M") => {
    const now = Math.floor(Date.now() / 1000);
    const config = {
        "1D": { from: now - 24 * 60 * 60, resolution: "5" },
        "1W": { from: now - 7 * 24 * 60 * 60, resolution: "30" },
        "1M": { from: now - 30 * 24 * 60 * 60, resolution: "60" },
        "1Y": { from: now - 365 * 24 * 60 * 60, resolution: "D" }
    }[range] || { from: now - 30 * 24 * 60 * 60, resolution: "60" };

    const data = await fetchFinnhub("/stock/candle", {
        symbol,
        resolution: config.resolution,
        from: config.from,
        to: now
    });

    if (!data || data.s !== "ok" || !Array.isArray(data.t) || !Array.isArray(data.c)) {
        const error = new Error("Historical candles not available for this symbol");
        error.statusCode = 404;
        throw error;
    }

    return {
        symbol,
        range,
        timestamps: data.t,
        closes: data.c
    };
};

export default {
    getStockQuote,
    getStockProfile,
    searchStocks,
    getStockCandles
};