const db = require('./db.js').promisePool;
const YahooFinance = require('yahoo-finance2').default;

const yahooFinance = new YahooFinance({
  suppressNotices: ['yahooSurvey'],
});

let lastSuccessfulQuotes = null;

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
      const results = await yahooFinance.quote(tickers);
      console.log(results);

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
};
module.exports = TaskStock;
