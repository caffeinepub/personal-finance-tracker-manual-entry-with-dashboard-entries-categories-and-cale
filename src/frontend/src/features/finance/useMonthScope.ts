import { useState } from 'react';

const currentDate = new Date();
const defaultMonth = currentDate.getMonth();
const defaultYear = currentDate.getFullYear();

let globalMonth = defaultMonth;
let globalYear = defaultYear;
const listeners: Array<() => void> = [];

export function useMonthScope() {
  const [selectedMonth, setSelectedMonthState] = useState(globalMonth);
  const [selectedYear, setSelectedYearState] = useState(globalYear);

  const setSelectedMonth = (month: number) => {
    globalMonth = month;
    setSelectedMonthState(month);
    listeners.forEach((listener) => listener());
  };

  const setSelectedYear = (year: number) => {
    globalYear = year;
    setSelectedYearState(year);
    listeners.forEach((listener) => listener());
  };

  return {
    selectedMonth,
    selectedYear,
    setSelectedMonth,
    setSelectedYear,
  };
}
