import React from 'react';
import {
  deposit,
  holder,
  CurrencySymbol,
  stockTransaction,
  currencyExchange,
  dividend,
} from '../stockType.tsx';
import './depositCurrencies.sass';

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
  const currencies: CurrencySymbol[] = ['$', '€', '₽', '₺'];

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
                const sumOfTotalHolder = depositList
                  .filter(
                    (deposit: deposit) =>
                      deposit.currencySymbol === currencySymbol &&
                      deposit.holderId === holder.id &&
                      deposit.txTypeId == 2
                  )
                  .reduce((acc: number, deposit: deposit) => acc + Number(deposit.sumDeposit), 0);
                const exchangeTotal = currencyExchanges
                  .filter(
                    (exchange: currencyExchange) =>
                      (exchange.fromCurrency === currencySymbol ||
                        exchange.toCurrency === currencySymbol) &&
                      exchange.holderId === holder.id &&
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
                  .filter((dividend: dividend) => dividend.holderId === holder.id)
                  .reduce(
                    (acc: number, dividend: dividend) =>
                      acc +
                      Number(
                        currencySymbol == '$'
                          ? Number(dividend.sumDividend) - Number(dividend.sumTax)
                          : 0
                      ),
                    0
                  );
                const sumOfTotalHolderStocks = stockTransactions
                  .filter(
                    (stockTransaction: stockTransaction) => stockTransaction.holderId === holder.id
                  )
                  .reduce(
                    (acc: number, stockTransaction: stockTransaction) =>
                      acc + Number(currencySymbol == '$' ? stockTransaction.total_amount : 0),
                    0
                  );
                const sumOfTotalHolderRemaining =
                  sumOfTotalHolder + exchangeTotal + sumOfDividends - sumOfTotalHolderStocks;
                return (
                  <div key={`holder${holder.id}`} className="holderSumWrap">
                    <div className="holderSumWrapInner">
                      {(sumOfTotalHolder + exchangeTotal + sumOfDividends).toFixed(2)}
                    </div>
                    <div className="holderSumWrapInner">{sumOfTotalHolderStocks.toFixed(2)}</div>
                    <div className="holderSumWrapInner">{sumOfTotalHolderRemaining.toFixed(2)}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
