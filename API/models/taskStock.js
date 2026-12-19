const db = require('./db.js').promisePool;
const YahooFinance = require('yahoo-finance2').default;

const yahooFinance = new YahooFinance({
  suppressNotices: ['yahooSurvey'],
});

let lastSuccessfulQuotes = null;
let lastSuccessfulRates = {};

const SYMBOL_TO_CODE = {
  $: 'USD',
  '€': 'EUR',
  '₽': 'RUB',
  '₺': 'TRY',
};

const USD_BASE_TICKERS = ['EURUSD=X', 'USDRUB=X', 'USDTRY=X'];

const quoteList = async tickers => {
  if (!tickers.length) return [];

  const results = await yahooFinance.quote(tickers);

  return Array.isArray(results) ? results : [results];
};

const priceBySymbol = quotes => {
  const prices = {};

  for (const item of quotes) {
    if (!item?.symbol) continue;

    prices[String(item.symbol).toUpperCase()] = item.regularMarketPrice;
  }

  return prices;
};

// Возвращает цену 1 единицы каждой валюты в долларах США ($)
const getUsdValues = async () => {
  const prices = priceBySymbol(await quoteList(USD_BASE_TICKERS));

  const eurUsd = Number(prices['EURUSD=X']);
  const usdRub = Number(prices['USDRUB=X']);
  const usdTry = Number(prices['USDTRY=X']);

  return {
    $: 1,
    '€': Number.isFinite(eurUsd) && eurUsd > 0 ? eurUsd : null,
    '₽': Number.isFinite(usdRub) && usdRub > 0 ? 1 / usdRub : null,
    '₺': Number.isFinite(usdTry) && usdTry > 0 ? 1 / usdTry : null,
  };
};

let TaskStock = {
  getStockData: async (userId, callBack) => {
    try {
      let stackData = {};
      let [data] = await db.query(`SELECT * FROM users where _id = ?`, [userId]);
      let userRole = data[0].role;
      if (userRole == 'admin') {
        [data] = await db.query(`SELECT * FROM stock_transactions`);
        stackData.stock_transactions = data;
        [data] = await db.query(`SELECT * FROM stocks`);
        stackData.stock = data;
        [data] = await db.query(`SELECT * FROM stock_dividends`);
        stackData.stock_dividends = data;
        [data] = await db.query(`SELECT * FROM deposit`);
        stackData.deposit = data;
        [data] = await db.query(`SELECT * FROM holders`);
        stackData.holders = data;
        [data] = await db.query('SELECT * FROM transactiontype');
        stackData.transactiontype = data;
        [data] = await db.query('SELECT * FROM currencyexchange');
        stackData.currencyexchange = data;
        callBack(stackData);
      } else {
        callBack({
          error: true,
          message: 'Роль пользователя не admin',
        });
      }
    } catch (err) {
      console.log(err);
      callBack({ error: err, message: 'failure' });
    }
  },

  getStockPrice: async (userId, callback) => {
    try {
      // 1. Проверка прав пользователя
      let [users] = await db.query(`SELECT * FROM users WHERE _id = ?`, [userId]);
      if (!users.length || users[0].role !== 'admin') {
        return callback({
          error: 'Роль пользователя не admin',
          message: 'Роль пользователя не admin',
        });
      }

      // 2. Забираем все тикеры напрямую из БД (уже без .US)
      let [stocks] = await db.query(
        `SELECT DISTINCT ticker FROM stocks WHERE ticker IS NOT NULL AND ticker != ''`
      );

      if (!stocks.length) {
        return callback({ updatedAt: new Date().toISOString(), quotes: {} });
      }

      // Если в будущем появятся тикеры с точкой (например, BRK.B), Yahoo ждёт дефис (BRK-B)
      const tickers = stocks.map(row => row.ticker.trim().toUpperCase().replace('.', '-'));

      // 3. Пакетный запрос к Yahoo Finance
      const results = await quoteList(tickers);

      // 4. Собираем удобный объект для фронтенда: { BTI: { price, ... }, MSFT: { price, ... } }
      const quotes = {};
      for (const item of results) {
        quotes[item.symbol] = {
          price: item.regularMarketPrice,
          change: item.regularMarketChange,
          changePercent: item.regularMarketChangePercent,
          currency: item.currency,
        };
      }

      const responseData = {
        updatedAt: new Date().toISOString(),
        quotes,
      };

      lastSuccessfulQuotes = responseData;
      callback(responseData);
    } catch (err) {
      console.log('Ошибка в getStockPrice:', err);
      if (lastSuccessfulQuotes) {
        return callback({ ...lastSuccessfulQuotes, stale: true });
      }
      callback({ error: err.message || 'failure', message: 'failure' });
    }
  },

  getCurrencyRate: async (userId, targetSymbol, callback) => {
    try {
      let [users] = await db.query(`SELECT * FROM users WHERE _id = ?`, [userId]);
      if (!users.length || users[0].role !== 'admin') {
        return callback({
          error: 'Роль пользователя не admin',
          message: 'Роль пользователя не admin',
        });
      }

      if (!SYMBOL_TO_CODE[targetSymbol]) {
        return callback({
          error: 'Неизвестная валюта',
          message: 'Неизвестная валюта',
        });
      }

      // 1. Забираем базовые курсы всех валют к USD за один запрос к Yahoo Finance
      const usdValues = await getUsdValues();
      const targetUsd = usdValues[targetSymbol];

      if (!targetUsd) {
        throw new Error(`Не удалось получить базовый курс для ${targetSymbol}`);
      }

      // 2. Вычисляем курс каждой валюты к целевой (targetSymbol) через USD
      const rates = { [targetSymbol]: 1 };

      for (const symbol of Object.keys(SYMBOL_TO_CODE)) {
        if (symbol === targetSymbol) continue;

        const sourceUsd = usdValues[symbol];
        if (sourceUsd && Number.isFinite(sourceUsd)) {
          rates[symbol] = sourceUsd / targetUsd;
        }
      }

      const responseData = {
        base: targetSymbol,
        rates,
        updatedAt: new Date().toISOString(),
      };

      lastSuccessfulRates[targetSymbol] = responseData;
      callback(responseData);
    } catch (err) {
      console.log('Ошибка в getCurrencyRate:', err);
      if (lastSuccessfulRates[targetSymbol]) {
        return callback({ ...lastSuccessfulRates[targetSymbol], stale: true });
      }
      callback({ error: err.message || 'failure', message: 'failure' });
    }
  },
};

module.exports = TaskStock;
