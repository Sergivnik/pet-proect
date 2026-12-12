import axios from 'axios';
import { URL } from '../middlewares/initialState';

export const GET_STOCK_TRANSACTIONS_SUCCESS = 'GET_STOCK_TRANSACTIONS_SUCCESS';
export const GET_STOCK_TRANSACTIONS_REQUEST = 'GET_STOCK_TRANSACTIONS_REQUEST';
export const GET_STOCK_TRANSACTIONS_FAILURE = 'GET_STOCK_TRANSACTIONS_FAILURE';

export const GET_CURRENT_STOCK_PRICE_SUCCESS = 'GET_CURRENT_STOCK_PRICE_SUCCESS';
export const GET_CURRENT_STOCK_PRICE_REQUEST = 'GET_CURRENT_STOCK_PRICE_REQUEST';
export const GET_CURRENT_STOCK_PRICE_FAILURE = 'GET_CURRENT_STOCK_PRICE_FAILURE';

export const getCurrentStockPrice = () => {
  return dispatch => {
    dispatch(getCurrentStockPriceRequest());
    axios
      .create({ withCredentials: true })
      .get(URL + '/stockPrice')
      .then(res => {
        console.log(res.data);

        dispatch(getCurrentStockPriceSuccess(res.data));
      })
      .catch(e => {
        console.log(e);
        dispatch(getCurrentStockPriceFailure());
      });
  };
};
export const getCurrentStockPriceRequest = () => ({
  type: GET_CURRENT_STOCK_PRICE_REQUEST,
});
export const getCurrentStockPriceSuccess = data => ({
  type: GET_CURRENT_STOCK_PRICE_SUCCESS,
  data,
});
export const getCurrentStockPriceFailure = () => ({
  type: GET_CURRENT_STOCK_PRICE_FAILURE,
});

export const getStockTransactions = () => {
  return dispatch => {
    dispatch(getStockTransactionsRequest());
    axios
      .create({ withCredentials: true })
      .get(URL + '/stock_transactions')
      .then(res => {
        dispatch(getStockTransactionsSuccess(res.data));
      })
      .catch(e => {
        console.log(e);
        dispatch(getStockTransactionsFailure());
      });
  };
};

export const getStockTransactionsRequest = () => ({
  type: GET_STOCK_TRANSACTIONS_REQUEST,
});

export const getStockTransactionsSuccess = data => ({
  type: GET_STOCK_TRANSACTIONS_SUCCESS,
  data,
});

export const getStockTransactionsFailure = () => ({
  type: GET_STOCK_TRANSACTIONS_FAILURE,
});
