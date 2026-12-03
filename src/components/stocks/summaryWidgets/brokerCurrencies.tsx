import React, { useEffect, useState } from 'react';
import { deposit, holder, CurrencySymbol, stockTransaction } from '../stockType.tsx';
import './depositCurrencies.sass';

interface BrokerCurrenciesProps {
  depositList: deposit[];
  stockTransactions: stockTransaction[];
  holders: holder[];
}

export const BrokerCurrencies = ({
  depositList = [],
  stockTransactions = [],
  holders = [],
}: BrokerCurrenciesProps) => {
  const currencies: CurrencySymbol[] = ['$', '€', '₽', '₺'];

  return (
    <div className="brokerCurrenciesContent">
      <div className="brokerCurrnciesHeader">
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
                      deposit.currencySymbol === currencySymbol && deposit.holderId === holder.id
                  )
                  .reduce((acc: number, deposit: deposit) => acc + Number(deposit.sumDeposit), 0);
                const sumOfTotalHolderStocks = stockTransactions
                  .filter(
                    (stockTransaction: stockTransaction) => stockTransaction.holderId === holder.id
                  )
                  .reduce(
                    (acc: number, stockTransaction: stockTransaction) =>
                      acc + Number(currencySymbol == '$' ? stockTransaction.total_amount : 0),
                    0
                  );
                const sumOfTotalHolderRemaining = sumOfTotalHolder - sumOfTotalHolderStocks;
                return (
                  <div key={`holder${holder.id}`} className="holderSumWrap">
                    <div className="holderSumWrapInner">{sumOfTotalHolder.toFixed(2)}</div>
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
