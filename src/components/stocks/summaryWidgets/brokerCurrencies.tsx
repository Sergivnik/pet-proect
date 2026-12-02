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
          </div>
        );
      })}
    </div>
  );
};
