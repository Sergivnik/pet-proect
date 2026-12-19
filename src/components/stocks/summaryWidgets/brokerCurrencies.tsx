import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  deposit,
  holder,
  CurrencySymbol,
  stockTransaction,
  currencyExchange,
  dividend,
} from '../stockType.tsx';
import { URL } from '../../../middlewares/initialState';
import './depositCurrencies.sass';

const currencies: CurrencySymbol[] = ['$', '€', '₽', '₺'];

const formatAmount = (value: number) =>
  (Math.round(value * 100) / 100).toLocaleString('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const calcBrokerCurrencyMetrics = (
  depositList: deposit[],
  stockTransactions: stockTransaction[],
  currencyExchanges: currencyExchange[],
  dividends: dividend[],
  currencySymbol: CurrencySymbol,
  holderId: number
) => {
  const sumOfTotalHolder = depositList
    .filter(
      (item: deposit) =>
        item.currencySymbol === currencySymbol &&
        Number(item.holderId) === holderId &&
        item.txTypeId == 2
    )
    .reduce((acc: number, item: deposit) => acc + Number(item.sumDeposit), 0);

  const exchangeTotal = currencyExchanges
    .filter(
      (exchange: currencyExchange) =>
        (exchange.fromCurrency === currencySymbol || exchange.toCurrency === currencySymbol) &&
        Number(exchange.holderId) === holderId &&
        exchange.txTypeId === 2
    )
    .reduce((acc: number, exchange: currencyExchange) => {
      let current = acc;

      if (exchange.fromCurrency === currencySymbol) {
        current -= Number(exchange.fromAmount);
      }
      if (exchange.toCurrency === currencySymbol) {
        current += Number(exchange.toAmount);
      }
      return current;
    }, 0);

  const sumOfDividends = dividends
    .filter((item: dividend) => Number(item.holderId) === holderId)
    .reduce(
      (acc: number, item: dividend) =>
        acc + Number(currencySymbol == '$' ? Number(item.sumDividend) - Number(item.sumTax) : 0),
      0
    );

  const sumOfTotalHolderStocks = stockTransactions
    .filter((item: stockTransaction) => Number(item.holderId) === holderId)
    .reduce(
      (acc: number, item: stockTransaction) =>
        acc + Number(currencySymbol == '$' ? item.total_amount : 0),
      0
    );

  const deposited = sumOfTotalHolder + exchangeTotal + sumOfDividends;
  const remaining = deposited - sumOfTotalHolderStocks;

  return {
    deposited,
    stocks: sumOfTotalHolderStocks,
    remaining,
  };
};

interface BrokerCurrenciesProps {
  depositList: deposit[];
  stockTransactions: stockTransaction[];
  holders: holder[];
  currencyExchanges: currencyExchange[];
  dividends: dividend[];
}

export const BrokerCurrencies = ({
  depositList = [],
  stockTransactions = [],
  holders = [],
  currencyExchanges = [],
  dividends = [],
}: BrokerCurrenciesProps) => {
  const [totalCurrency, setTotalCurrency] = useState<CurrencySymbol>('$');
  const [rates, setRates] = useState<Partial<Record<CurrencySymbol, number>> | null>(null);

  useEffect(() => {
    let cancelled = false;

    axios
      .create({ withCredentials: true })
      .get(URL + '/currencyRate', { params: { symbol: totalCurrency } })
      .then(res => {
        if (!cancelled) setRates(res.data?.rates ?? null);
      })
      .catch(error => {
        console.log(error);
        if (!cancelled) setRates(null);
      });

    return () => {
      cancelled = true;
    };
  }, [totalCurrency]);

  const totalForHolder = (holderId: number) => {
    if (!rates) return null;

    let totalDeposited = 0;
    let totalStocks = 0;
    let totalRemaining = 0;

    for (const currencySymbol of currencies) {
      const rate = rates[currencySymbol];
      if (rate == null || !Number.isFinite(Number(rate))) return null;

      const numericRate = Number(rate);
      const metrics = calcBrokerCurrencyMetrics(
        depositList,
        stockTransactions,
        currencyExchanges,
        dividends,
        currencySymbol,
        holderId
      );

      totalDeposited += metrics.deposited * numericRate;
      totalStocks += metrics.stocks * numericRate;
      totalRemaining += metrics.remaining * numericRate;
    }

    return {
      deposited: totalDeposited,
      stocks: totalStocks,
      remaining: totalRemaining,
    };
  };

  return (
    <div className="brokerCurrenciesContent">
      <div className="brokerCurrnciesHeader">
        <div className="nameOfHeader">Stock</div>
        {holders.map((holder: holder) => {
          return (
            <div key={`holder${holder.id}`} className="headerDiwHolderWrap">
              <div className="topSubHeaderDiv">{holder.holderName}</div>
              <div className="subHeaderWrap">
                <div className="divSubHeader">Внесено</div>
                <div className="divSubHeader">Акции</div>
                <div className="divSubHeader">Осталось</div>
              </div>
            </div>
          );
        })}
      </div>
      {currencies.map((currencySymbol: CurrencySymbol) => {
        return (
          <div key={`currencySymbol${currencySymbol}`} className="currencySymbolString">
            <div className="currencySymbolWrap">{currencySymbol}</div>
            <div className="currencyHolderSum">
              {holders.map((holder: holder) => {
                const metrics = calcBrokerCurrencyMetrics(
                  depositList,
                  stockTransactions,
                  currencyExchanges,
                  dividends,
                  currencySymbol,
                  Number(holder.id)
                );

                return (
                  <div key={`holder${holder.id}`} className="holderSumWrap">
                    <div className="holderSumWrapInner">{formatAmount(metrics.deposited)}</div>
                    <div className="holderSumWrapInner">{formatAmount(metrics.stocks)}</div>
                    <div className="holderSumWrapInner">{formatAmount(metrics.remaining)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="currencySymbolString footColor">
        <div className="currencySymbolWrap">
          <select
            className="currencyTotalSelect"
            value={totalCurrency}
            onChange={event => setTotalCurrency(event.target.value as CurrencySymbol)}
          >
            {currencies.map((currencySymbol: CurrencySymbol) => (
              <option key={`totalBrokerCurrency${currencySymbol}`} value={currencySymbol}>
                {currencySymbol}
              </option>
            ))}
          </select>
        </div>
        <div className="currencyHolderSum">
          {holders.map((holder: holder) => {
            const totals = totalForHolder(Number(holder.id));

            return (
              <div key={`brokerCurrencyTotal${holder.id}`} className="holderSumWrap">
                <div className="holderSumWrapInner">
                  {totals == null ? '' : formatAmount(totals.deposited)}
                </div>
                <div className="holderSumWrapInner">
                  {totals == null ? '' : formatAmount(totals.stocks)}
                </div>
                <div className="holderSumWrapInner">
                  {totals == null ? '' : formatAmount(totals.remaining)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
