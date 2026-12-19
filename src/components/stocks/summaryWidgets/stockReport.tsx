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

  const getHolderCurrentPortfolioValue = (
    stockList: stock[],
    transactions: stockTransaction[],
    stocksPrice: StocksPriceResponse,
    holderId: number
  ): number => {
    return stockList.reduce((totalValue, s) => {
      const qty = transactions.reduce((acc, t) => {
        if (Number(t.stockId) === Number(s.id) && Number(t.holderId) === holderId) {
          const q = Number(t.quantity);
          return t.action_type === 'SELL' ? acc - q : acc + q;
        }
        return acc;
      }, 0);

      if (qty <= 0 || !s.ticker) return totalValue;

      const currentPrice = Number(stocksPrice?.quotes?.[s.ticker]?.price) || 0;
      return totalValue + qty * currentPrice;
    }, 0);
  };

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
                const avgBuyPrice: number = getWeightedAvgBuyPrice(
                  stockTransactions,
                  Number(stock.id),
                  Number(holder.id)
                );
                const currentPrice = stock.ticker
                  ? stocksPrice?.quotes?.[stock.ticker]?.price
                  : undefined;
                const numberOfStock = stockTransactions
                  .filter(
                    (stockTransaction: stockTransaction) =>
                      stockTransaction.stockId === stock.id &&
                      stockTransaction.holderId === holder.id
                  )
                  .reduce(
                    (acc: number, stockTransaction: stockTransaction) =>
                      acc + Number(stockTransaction.quantity),
                    0
                  );
                if (numberOfStock <= 0) {
                  return (
                    <div key={`holder${holder.id}`} className="stockReportHolderWrap">
                      <div className="divSubCell6">-</div>
                      <div className="divSubCell6">-</div>
                      <div className="divSubCell6">-</div>
                      <div className="divSubCell6">-</div>
                      <div className="divSubCell6">-</div>
                      <div className="divSubCell6">-</div>
                    </div>
                  );
                }
                const dividend = dividends
                  .filter(
                    (dividend: dividend) =>
                      dividend.stockId === stock.id && dividend.holderId === holder.id
                  )
                  .reduce(
                    (acc: number, dividend: dividend) =>
                      acc + Number(dividend.sumDividend) - Number(dividend.sumTax),
                    0
                  );
                const totalSumStock = stockTransactions
                  .filter(
                    (stockTransaction: stockTransaction) => stockTransaction.holderId === holder.id
                  )
                  .reduce(
                    (acc: number, stockTransaction: stockTransaction) =>
                      acc + Number(stockTransaction.total_amount),
                    0
                  );

                return (
                  <div key={`holder${holder.id}`} className="stockReportHolderWrap">
                    <div className="divSubCell6">{avgBuyPrice.toFixed(2)}</div>
                    <div className="divSubCell6">{Number(currentPrice).toFixed(2)}</div>
                    <div className="divSubCell6">{numberOfStock}</div>
                    <div className="divSubCell6">{dividend.toFixed(2)}</div>
                    <div className="divSubCell6">
                      {(
                        (Number(currentPrice) - Number(avgBuyPrice)) * numberOfStock +
                        dividend
                      ).toFixed(2)}
                    </div>
                    <div className="divSubCell6">
                      {`${(((avgBuyPrice * numberOfStock) / totalSumStock) * 100).toFixed(2)}%`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      <div className="stockReportRow footColor">
        <div className="stockReportCell">Итого</div>
        <div className="stockReportStringWrap">
          {holders.map((holder: holder) => {
            const totalBuyStock = stockTransactions
              .filter((t: stockTransaction) => Number(t.holderId) === Number(holder.id))
              .reduce((acc: number, t: stockTransaction) => {
                const amount = Number(t.total_amount);
                return t.action_type === 'SELL' ? acc - amount : acc + amount;
              }, 0);

            const totalCurrentValue = getHolderCurrentPortfolioValue(
              stockList,
              stockTransactions,
              stocksPrice,
              Number(holder.id)
            );
            const dividend = dividends
              .filter((dividend: dividend) => dividend.holderId === holder.id)
              .reduce(
                (acc: number, dividend: dividend) =>
                  acc + Number(dividend.sumDividend) - Number(dividend.sumTax),
                0
              );
            const numberOfStockHolder = stockTransactions
              .filter(
                (stockTransaction: stockTransaction) => stockTransaction.holderId === holder.id
              )
              .reduce(
                (acc: number, stockTransaction: stockTransaction) =>
                  acc + Number(stockTransaction.quantity),
                0
              );
            console.log(numberOfStockHolder);

            if (numberOfStockHolder <= 0) {
              return (
                <div key={`holder${holder.id}`} className="stockReportHolderWrap">
                  <div className="divSubCell6">-</div>
                  <div className="divSubCell6">-</div>
                  <div className="divSubCell6">-</div>
                  <div className="divSubCell6">-</div>
                  <div className="divSubCell6">-</div>
                  <div className="divSubCell6">-</div>
                </div>
              );
            }

            return (
              <div key={`holderFoot${holder.id}`} className="stockReportHolderWrap">
                <div className="divSubCell6">{totalBuyStock.toFixed(2)}</div>
                <div className="divSubCell6">{totalCurrentValue.toFixed(2)}</div>
                <div className="divSubCell6">-</div>
                <div className="divSubCell6">{dividend}</div>
                <div className="divSubCell6">
                  {(totalCurrentValue - totalBuyStock + dividend).toFixed(2)}
                </div>
                <div className="divSubCell6">
                  {(((totalCurrentValue - totalBuyStock) / totalBuyStock) * 100).toFixed(2)}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
