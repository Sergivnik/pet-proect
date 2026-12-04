import React, { useState } from 'react';
import { addData, editData } from '../../actions/editDataAction.js';
import { useDispatch } from 'react-redux';
import { currencyExchange, CurrencySymbol, holder, transactionType } from './stockType.tsx';
import { RenderSelect } from './standartComponents/renderSelect.tsx';
import './stocks.sass';

interface CurrencyExchangeProps {
  exchangeList: currencyExchange[];
  transactionType: transactionType[];
  holders: holder[];
}

const toInputDateTime = (value: string | null | undefined) => {
  if (!value) return '';

  return value.replace(' ', 'T').slice(0, 16);
};

const formatDate = (value: string) => {
  if (!value) return '';

  const withSeconds = value.length === 16 ? `${value}:00` : value;
  return withSeconds.replace('T', ' ');
};

const formatAmount = (value: number | string | null | undefined) => {
  if (value === null || value === undefined || value === '') return '';

  const amount = Number(value);

  if (Number.isNaN(amount)) return '';

  return amount.toFixed(2);
};

const currencies: CurrencySymbol[] = ['$', '€', '₽', '₺'];

export const CurrencyExchange = ({
  exchangeList = [],
  transactionType = [],
  holders = [],
}: CurrencyExchangeProps) => {
  const dispatch: any = useDispatch();

  const getTimestamp = (date?: string | null): number => {
    if (!date) return 0;
    return new Date(date.replace(' ', 'T')).getTime();
  };

  const sortedExchanges = [...exchangeList].sort(
    (a, b) => getTimestamp(a.date) - getTimestamp(b.date)
  );

  const [addNew, setAddNew] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [clickedIdString, setClickedIdString] = useState<number | null | undefined>(null);

  const [newDate, setNewDate] = useState('');
  const [newFromCurrency, setNewFromCurrency] = useState<CurrencySymbol>('$');
  const [newFromAmount, setNewFromAmount] = useState('');
  const [newToCurrency, setNewToCurrency] = useState<CurrencySymbol>('₽');
  const [newToAmount, setNewToAmount] = useState('');
  const [newTxTypeId, setNewTxTypeId] = useState<number | null>(null);
  const [newHolderId, setNewHolderId] = useState<number | null>(null);

  const [editDate, setEditDate] = useState('');
  const [editFromCurrency, setEditFromCurrency] = useState<CurrencySymbol>('$');
  const [editFromAmount, setEditFromAmount] = useState('');
  const [editToCurrency, setEditToCurrency] = useState<CurrencySymbol>('₽');
  const [editToAmount, setEditToAmount] = useState('');
  const [editTxTypeId, setEditTxTypeId] = useState<number | null>(null);
  const [editHolderId, setEditHolderId] = useState<number | null>(null);

  const resetAdd = () => {
    setAddNew(false);
    setNewDate('');
    setNewFromCurrency('$');
    setNewFromAmount('');
    setNewToCurrency('₽');
    setNewToAmount('');
    setNewTxTypeId(null);
    setNewHolderId(null);
  };

  const handleAdd = () => {
    setAddNew(true);
  };

  const handleClickSting = (item: currencyExchange) => {
    if (item.id) {
      let strigId: number = item.id;
      if (strigId != clickedIdString) {
        setClickedIdString(strigId);
      } else {
        setClickedIdString(null);
      }
    }
  };

  const getClassNemeString = (item: currencyExchange) => {
    if (item.id && item.id === clickedIdString) {
      return 'addStockTableString stringMarked';
    }
    return 'addStockTableString';
  };

  const handleStartEdit = (item: currencyExchange) => {
    if (!item.id) return;
    setEditingId(item.id);
    setEditDate(toInputDateTime(item.date));
    setEditFromCurrency(item.fromCurrency);
    setEditFromAmount(String(item.fromAmount ?? ''));
    setEditToCurrency(item.toCurrency);
    setEditToAmount(String(item.toAmount ?? ''));
    setEditTxTypeId(item.txTypeId ?? null);
    setEditHolderId(item.holderId ?? null);
  };

  const handleAddSave = () => {
    if (!newDate || newTxTypeId === null || newHolderId === null) return;
    if (!Number.isFinite(Number(newFromAmount)) || !Number.isFinite(Number(newToAmount))) return;
    if (newFromAmount === '' || newToAmount === '') return;

    dispatch(
      addData(
        {
          date: formatDate(newDate),
          txTypeId: newTxTypeId,
          fromCurrency: newFromCurrency,
          fromAmount: Number(newFromAmount),
          toCurrency: newToCurrency,
          toAmount: Number(newToAmount),
          holderId: newHolderId,
        },
        'currencyexchange'
      )
    );

    resetAdd();
  };

  const handleEditSave = (id: number) => {
    if (!editDate || editTxTypeId === null || editHolderId === null) return;
    if (!Number.isFinite(Number(editFromAmount)) || !Number.isFinite(Number(editToAmount))) return;
    if (editFromAmount === '' || editToAmount === '') return;

    dispatch(
      editData(
        {
          id,
          date: formatDate(editDate),
          txTypeId: editTxTypeId,
          fromCurrency: editFromCurrency,
          fromAmount: Number(editFromAmount),
          toCurrency: editToCurrency,
          toAmount: Number(editToAmount),
          holderId: editHolderId,
        },
        'currencyexchange'
      )
    );

    setEditingId(null);
  };

  const handleKeyDownAdd = (e: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddSave();
    }

    if (e.key === 'Escape') {
      resetAdd();
    }
  };

  const handleKeyDownEdit = (
    e: React.KeyboardEvent<HTMLInputElement | HTMLSelectElement>,
    id: number
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleEditSave(id);
    }

    if (e.key === 'Escape') {
      setEditingId(null);
    }
  };

  const renderInput = (
    value: string,
    onChange: (value: string) => void,
    placeholder: string,
    type: string,
    onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
  ) => (
    <div className="currencyExchangeTableDiv">
      <input
        className="addStockInput"
        type={type}
        step={type === 'number' ? '0.01' : undefined}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        onKeyDown={onKeyDown}
      />
    </div>
  );

  const renderCurrency = (
    value: CurrencySymbol,
    onChange: (value: CurrencySymbol) => void,
    onKeyDown: (e: React.KeyboardEvent<HTMLSelectElement>) => void
  ) => (
    <div className="currencyExchangeTableDiv">
      <select
        className="addStockInput"
        value={value}
        onChange={e => onChange(e.target.value as CurrencySymbol)}
        onKeyDown={onKeyDown}
      >
        {currencies.map(currency => (
          <option key={currency} value={currency}>
            {currency}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="addStockContainer">
      <div className="addStockTableHeader">
        <div className="currencyExchangeTableHeaderDiv">Дата</div>
        <div className="currencyExchangeTableHeaderDiv">Из</div>
        <div className="currencyExchangeTableHeaderDiv">Сумма</div>
        <div className="currencyExchangeTableHeaderDiv">В</div>
        <div className="currencyExchangeTableHeaderDiv">Сумма</div>
        <div className="currencyExchangeTableHeaderDiv">Тип операции</div>
        <div className="currencyExchangeTableHeaderDiv">Держатель</div>
      </div>

      {sortedExchanges.map(item => {
        const isEditing = editingId === item.id;

        return (
          <div
            key={`currencyExchangeKey${item.id}`}
            className={getClassNemeString(item)}
            onClick={() => handleClickSting(item)}
            onDoubleClick={() => handleStartEdit(item)}
          >
            {isEditing ? (
              <>
                {renderInput(editDate, setEditDate, 'Дата', 'datetime-local', e => {
                  if (!item.id) return;
                  handleKeyDownEdit(e, item.id);
                })}

                {renderCurrency(editFromCurrency, setEditFromCurrency, e => {
                  if (!item.id) return;
                  handleKeyDownEdit(e, item.id);
                })}

                {renderInput(editFromAmount, setEditFromAmount, 'Сумма', 'number', e => {
                  if (!item.id) return;
                  handleKeyDownEdit(e, item.id);
                })}

                {renderCurrency(editToCurrency, setEditToCurrency, e => {
                  if (!item.id) return;
                  handleKeyDownEdit(e, item.id);
                })}

                {renderInput(editToAmount, setEditToAmount, 'Сумма', 'number', e => {
                  if (!item.id) return;
                  handleKeyDownEdit(e, item.id);
                })}

                <RenderSelect
                  isEditMode
                  options={transactionType}
                  valueKey="id"
                  labelKey="txType"
                  currentValue={editTxTypeId}
                  onChange={val => setEditTxTypeId(val !== null ? Number(val) : null)}
                  onKeyDown={e => {
                    if (!item.id) return;
                    handleKeyDownEdit(e, item.id);
                  }}
                  placeholder="Тип операции"
                  cellClassName="currencyExchangeTableDiv"
                />

                <RenderSelect
                  isEditMode
                  options={holders}
                  valueKey="id"
                  labelKey="holderName"
                  currentValue={editHolderId}
                  onChange={val => setEditHolderId(val !== null ? Number(val) : null)}
                  onKeyDown={e => {
                    if (!item.id) return;
                    handleKeyDownEdit(e, item.id);
                  }}
                  placeholder="Держатель"
                  cellClassName="currencyExchangeTableDiv"
                />
              </>
            ) : (
              <>
                <div className="currencyExchangeTableDiv">
                  <span className="addStockTableSpan">
                    {new Date(item.date?.replace(' ', 'T') ?? '').toLocaleString()}
                  </span>
                </div>

                <div className="currencyExchangeTableDiv">
                  <span className="addStockTableSpan">{item.fromCurrency}</span>
                </div>

                <div className="currencyExchangeTableDiv">
                  <span className="addStockTableSpan">{formatAmount(item.fromAmount)}</span>
                </div>

                <div className="currencyExchangeTableDiv">
                  <span className="addStockTableSpan">{item.toCurrency}</span>
                </div>

                <div className="currencyExchangeTableDiv">
                  <span className="addStockTableSpan">{formatAmount(item.toAmount)}</span>
                </div>

                <RenderSelect
                  isEditMode={false}
                  options={transactionType}
                  valueKey="id"
                  labelKey="txType"
                  currentValue={item.txTypeId ?? null}
                  onChange={() => undefined}
                  placeholder="Тип операции"
                  cellClassName="currencyExchangeTableDiv"
                />

                <RenderSelect
                  isEditMode={false}
                  options={holders}
                  valueKey="id"
                  labelKey="holderName"
                  currentValue={item.holderId ?? null}
                  onChange={() => undefined}
                  placeholder="Держатель"
                  cellClassName="currencyExchangeTableDiv"
                />
              </>
            )}
          </div>
        );
      })}

      <div className="addStockTableString" onDoubleClick={handleAdd}>
        {addNew ? (
          <>
            {renderInput(newDate, setNewDate, 'Дата', 'datetime-local', handleKeyDownAdd)}
            {renderCurrency(newFromCurrency, setNewFromCurrency, handleKeyDownAdd)}
            {renderInput(newFromAmount, setNewFromAmount, 'Сумма', 'number', handleKeyDownAdd)}
            {renderCurrency(newToCurrency, setNewToCurrency, handleKeyDownAdd)}
            {renderInput(newToAmount, setNewToAmount, 'Сумма', 'number', handleKeyDownAdd)}
            <RenderSelect
              isEditMode
              options={transactionType}
              valueKey="id"
              labelKey="txType"
              currentValue={newTxTypeId}
              onChange={val => setNewTxTypeId(val !== null ? Number(val) : null)}
              onKeyDown={handleKeyDownAdd}
              placeholder="Тип операции"
              cellClassName="currencyExchangeTableDiv"
            />
            <RenderSelect
              isEditMode
              options={holders}
              valueKey="id"
              labelKey="holderName"
              currentValue={newHolderId}
              onChange={val => setNewHolderId(val !== null ? Number(val) : null)}
              onKeyDown={handleKeyDownAdd}
              placeholder="Держатель"
              cellClassName="currencyExchangeTableDiv"
            />
          </>
        ) : (
          <div className="addCurrencyExchangeDiv">
            <span className="addStockTableSpan">+ Добавить обмен (двойной щелчок)</span>
          </div>
        )}
      </div>
    </div>
  );
};
