import { stockStore } from './stockStore.js';
import { ADD_DATA_SUCCESS, EDIT_DATA_SUCCESS } from '../../actions/editDataAction';
import {
  GET_CURRENT_STOCK_PRICE_REQUEST,
  GET_CURRENT_STOCK_PRICE_SUCCESS,
  GET_CURRENT_STOCK_PRICE_FAILURE,
} from '../../actions/stockAction';

export const stockReducer = (store = stockStore, action) => {
  switch (action.type) {
    case GET_CURRENT_STOCK_PRICE_REQUEST:
      return {
        ...store,
        status: 'LOADING',
      };
    case GET_CURRENT_STOCK_PRICE_SUCCESS:
      console.log('GET_CURRENT_STOCK_PRICE_SUCCESS', action.data);
      return {
        ...store,
        stocksPrice: action.data, // Сохраняем { updatedAt, quotes: { AAPL: { price, ... } } }
        status: null,
      };
    case GET_CURRENT_STOCK_PRICE_FAILURE:
      return {
        ...store,
        status: 'ERROR',
      };
    case 'GET_STOCK_TRANSACTIONS_SUCCESS':
      console.log('GET_STOCK_TRANSACTIONS_SUCCESS', action.data);
      return {
        ...store,
        stock_transactions: action.data.stock_transactions,
        stocks: action.data.stock,
        stock_dividends: action.data.stock_dividends || [],
        deposit: action.data.deposit || [],
        holders: action.data.holders || [],
        transactionType: action.data.transactiontype,
        currencyexchange: action.data.currencyexchange || [],
        status: null,
      };
    case 'GET_STOCK_TRANSACTIONS_REQUEST':
      return { ...store, status: 'LOADING' };
    case 'GET_STOCK_TRANSACTIONS_FAILURE':
      return { ...store, status: 'ERROR' };
    case ADD_DATA_SUCCESS: {
      console.log('ADD_DATA_SUCCESS', action.data);
      if (action.editTable === 'stocks') {
        const newStock = {
          ...action.data,
          id: action.dataServer.insertId,
        };
        return {
          ...store,
          stocks: [...store.stocks, newStock],
          status: null,
        };
      }
      if (action.editTable === 'stock_transactions') {
        const newTransaction = {
          ...action.data,
          id: action.dataServer.insertId,
        };
        return {
          ...store,
          stock_transactions: [...store.stock_transactions, newTransaction],
          status: null,
        };
      }
      if (action.editTable === 'stock_dividends') {
        const newDividend = {
          ...action.data,
          id: action.dataServer.insertId,
        };
        return {
          ...store,
          stock_dividends: [...store.stock_dividends, newDividend],
          status: null,
        };
      }
      if (action.editTable === 'deposit') {
        const newDeposit = { ...action.data, id: action.dataServer.insertId };
        return { ...store, deposit: [...store.deposit, newDeposit], status: null };
      }
      if (action.editTable === 'currencyexchange') {
        const newExchange = { ...action.data, id: action.dataServer.insertId };
        return {
          ...store,
          currencyexchange: [...store.currencyexchange, newExchange],
          status: null,
        };
      }
    }
    case EDIT_DATA_SUCCESS: {
      console.log('EDIT_DATA_SUCCESS', action.newData);
      if (action.editTable === 'stocks') {
        let arrStocks = [...store.stocks];
        let indexStock = arrStocks.findIndex(stock => stock.id == action.newData.id);
        arrStocks[indexStock] = action.newData;
        return { ...store, stocks: arrStocks };
      }
      if (action.editTable === 'stock_transactions') {
        let arrTransactions = [...store.stock_transactions];
        let indexTransaction = arrTransactions.findIndex(
          transaction => transaction.id == action.newData.id
        );
        arrTransactions[indexTransaction] = action.newData;
        arrTransactions[indexTransaction].total_amount =
          action.newData.quantity * action.newData.price + action.newData.commission;
        return { ...store, stock_transactions: arrTransactions };
      }
      if (action.editTable === 'stock_dividends') {
        let arrDividends = [...store.stock_dividends];
        let indexDividend = arrDividends.findIndex(item => item.id == action.newData.id);
        arrDividends[indexDividend] = action.newData;
        return { ...store, stock_dividends: arrDividends };
      }
      if (action.editTable === 'deposit') {
        let arrDeposit = [...store.deposit];
        let indexDeposit = arrDeposit.findIndex(deposit => deposit.id == action.newData.id);
        arrDeposit[indexDeposit] = action.newData;
        return { ...store, deposit: arrDeposit };
      }
      if (action.editTable === 'currencyexchange') {
        let arrExchange = [...store.currencyexchange];
        let indexExchange = arrExchange.findIndex(item => item.id == action.newData.id);
        arrExchange[indexExchange] = action.newData;
        return { ...store, currencyexchange: arrExchange };
      }
    }
    default:
      return store;
  }
};
