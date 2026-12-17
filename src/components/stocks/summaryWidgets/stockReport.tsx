import React from 'react';
import {
  stock,
  holder,
  CurrencySymbol,
  stockTransaction,
  StocksPriceResponse,
  dividend,
} from '../stockType.tsx';
import './depositCurrencies.sass';

interface StockReportProps {
  stockList: stock[];
  stockTransactions: stockTransaction[];
  holders: holder[];
  stocksPrice: StocksPriceResponse;
  dividends: dividend[];
}

const getWeightedAvgBuyPrice = (
  transactions: stockTransaction[],
  stockId: number,
  holderId: number,
  includeCommission = true
): number => {
  const { cost, qty } = transactions.reduce(
    (acc, t) => {
      if (t.stockId === stockId && t.holderId === holderId && t.action_type === 'BUY') {
        const transactionCost = includeCommission
          ? Number(t.total_amount)
          : Number(t.price) * Number(t.quantity);

        acc.cost += transactionCost;
        acc.qty += Number(t.quantity);
      }
      return acc;
    },
    { cost: 0, qty: 0 }
  );

  return qty > 0 ? cost / qty : 0;
};

export const StockReport = ({
  stockList = [],
  stockTransactions = [],
  holders = [],
  stocksPrice = {},
  dividends = [],
}: StockReportProps) => {
  const currencies: CurrencySymbol[] = ['$', '€', '₽', '₺'];

  return (
    <div className="stockReportContent">
      <div className="stockReportHeader">
        <div className="nameOfHeader">Тикер</div>
        {holders.map((holder: holder) => {
          return (
            <div key={`holder${holder.id}`} className="headerDiwHolderWrap">
              <div className="topSubHeaderDiv">{holder.holderName}</div>
              <div className="subHeaderWrap">
                <div className="divSubHeader6">Покупка</div>
                <div className="divSubHeader6">Цена</div>
                <div className="divSubHeader6">Кол-во</div>
                <div className="divSubHeader6">Див-ды</div>
                <div className="divSubHeader6">Рост</div>
                <div className="divSubHeader6">Доля</div>
              </div>
            </div>
          );
        })}
      </div>
      {stockList.map((stock: stock) => {
        return (
          <div key={`stock${stock.id}`} className="stockReportRow">
            <div className="stockReportCell">{stock.ticker}</div>
            <div className="stockReportStringWrap">
              {holders.map((holder: holder) => {
                const avgBuyPrice = getWeightedAvgBuyPrice(
                  stockTransactions,
                  Number(stock.id),
                  Number(holder.id)
                );
                return (
                  <div key={`holder${holder.id}`} className="stockReportHolderWrap">
                    <div className="divSubCell6">
                      {avgBuyPrice > 0 ? avgBuyPrice.toFixed(2) : '-'}
                    </div>
                    {/* Остальные колонки: Цена, Кол-во, Див-ды, Рост, Доля */}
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
