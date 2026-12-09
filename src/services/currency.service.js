const convertCurrency = async (from, to, amount) => {
    if (from === to) {
        return {
            from,
            to,
            amount,
            rate: 1,
            result: amount,
            date: new Date().toISOString().split("T")[0]
        };
    }

    const url = new URL("https://api.frankfurter.app/latest");
    url.searchParams.set("amount", amount);
    url.searchParams.set("from", from);
    url.searchParams.set("to", to);

    const response = await fetch(url);

    if (!response.ok) {
        const error = new Error("Currency pair not supported or failed to fetch rate");
        error.statusCode = response.status === 404 ? 400 : 502;
        throw error;
    }

    const data = await response.json();
    const convertedValue = data.rates[to];

    return {
        from,
        to,
        amount,
        rate: Number((convertedValue / amount).toFixed(6)),
        result: convertedValue,
        date: data.date
    };
};

export default {
    convertCurrency
};