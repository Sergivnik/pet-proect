import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { deposit, holder, CurrencySymbol, currencyExchange } from '../stockType.tsx';
import { URL } from '../../../middlewares/initialState';
import './depositCurrencies.sass';

const currencies: CurrencySymbol[] = ['$', '€', '₽', '₺'];

const calcDepositBalance = (
  depositList: deposit[],
  currencyExchanges: currencyExchange[],
  currencySymbol: CurrencySymbol,
  holderId: number
) => {
  const listDepositHolderCurrency = depositList.filter(
    (item: deposit) => item.currencySymbol === currencySymbol && item.holderId === holderId
  );
  let sumOfDepositCurrency = 0;

  listDepositHolderCurrency.forEach((item: deposit) => {
    if (item.txTypeId == 1) {
      sumOfDepositCurrency =
        sumOfDepositCurrency + Number(item.sumDeposit) + Number(item.sumInterest);
    } else sumOfDepositCurrency = sumOfDepositCurrency - Number(item.sumDeposit);
  });

  const exchangeTotal = currencyExchanges
    .filter(
      (exchange: currencyExchange) =>
        (exchange.fromCurrency === currencySymbol || exchange.toCurrency === currencySymbol) &&
        exchange.holderId === holderId &&
        exchange.txTypeId === 1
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

  return Math.round((sumOfDepositCurrency + exchangeTotal) * 100) / 100;
};

const formatAmount = (value: number) =>
  (Math.round(value * 100) / 100).toLocaleString('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

interface DepositCurrenciesProps {
  depositList: deposit[];
  holders: holder[];
  currencyExchanges: currencyExchange[];
}

export const DepositCurrencies = ({
  depositList = [],
  holders = [],
  currencyExchanges = [],
}: DepositCurrenciesProps) => {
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

    let total = 0;

    for (const currencySymbol of currencies) {
      const rate = rates[currencySymbol];
      if (rate == null || !Number.isFinite(Number(rate))) return null;

      total +=
        calcDepositBalance(depositList, currencyExchanges, currencySymbol, holderId) * Number(rate);
    }

    return total;
  };

  return (
    <div className="depositCurrnciesContent">
      <div className="depositCurrnciesHeader">
        <div className="nameOfHeader">Deposit</div>
        {holders.map((holder: holder) => {
          return (
            <div key={`holder${holder.id}`} className="headerDiwHolderWrap">
              {holder.holderName}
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
                return (
                  <div
                    key={`currencyHolderSum${currencySymbol}${holder.holderName}`}
                    className="currencyHolderSumWrap"
                  >
                    {formatAmount(
                      calcDepositBalance(
                        depositList,
                        currencyExchanges,
                        currencySymbol,
                        Number(holder.id)
                      )
                    )}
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
              <option key={`totalCurrency${currencySymbol}`} value={currencySymbol}>
                {currencySymbol}
              </option>
            ))}
          </select>
        </div>
        <div className="currencyHolderSum">
          {holders.map((holder: holder) => {
            const total = totalForHolder(Number(holder.id));

            return (
              <div key={`currencyTotal${holder.id}`} className="currencyHolderSumWrap">
                {total == null ? '' : formatAmount(total)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
