const getCryptoPrices = async (ids = "bitcoin,ethereum,solana,binancecoin,ripple", vsCurrency = "usd") => {
    const url = new URL("https://api.coingecko.com/api/v3/coins/markets");
    url.searchParams.set("vs_currency", vsCurrency);
    url.searchParams.set("ids", ids);
    url.searchParams.set("order", "market_cap_desc");
    url.searchParams.set("sparkline", "false");

    const response = await fetch(url, {
        headers: {
            "Accept": "application/json",
            "User-Agent": "Tickr-App/1.0"
        }
    });

    if (!response.ok) {
        const error = new Error("Failed to fetch crypto data");
        error.statusCode = 502;
        throw error;
    }

    const data = await response.json();

    return data.map((coin) => ({
        id: coin.id,
        symbol: coin.symbol.toUpperCase(),
        name: coin.name,
        image: coin.image,
        currentPrice: coin.current_price,
        priceChange24h: coin.price_change_24h,
        percentChange24h: coin.price_change_percentage_24h,
        high24h: coin.high_24h,
        low24h: coin.low_24h,
        marketCap: coin.market_cap
    }));
};

export default {
    getCryptoPrices
};