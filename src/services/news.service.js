const getMarketNews = async (category = "general", limit = 15) => {
    const apiKey = process.env.FINNHUB_API_KEY;

    if (!apiKey) {
        const error = new Error("Finnhub API key is not configured");
        error.statusCode = 500;
        throw error;
    }

    const url = new URL("https://finnhub.io/api/v1/news");
    url.searchParams.set("category", category);

    const response = await fetch(url, {
        headers: {
            "X-Finnhub-Token": apiKey
        }
    });

    if (!response.ok) {
        const error = new Error("Failed to fetch market news");
        error.statusCode = 502;
        throw error;
    }

    const data = await response.json();

    // Ambil sejumlah berita sesuai limit dan rapikan propertinya
    return data.slice(0, limit).map((item) => ({
        id: item.id,
        category: item.category,
        headline: item.headline,
        summary: item.summary,
        source: item.source,
        url: item.url,
        image: item.image,
        datetime: item.datetime
    }));
};

export default {
    getMarketNews
};