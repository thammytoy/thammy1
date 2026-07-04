import React from "react";
import { CATEGORIES, Transaction, MonthSummary } from "../types";
import { BarChart3, TrendingUp, TrendingDown, DollarSign, PieChart, Layers, CalendarRange } from "lucide-react";

interface MonthlySummaryProps {
  transactions: Transaction[]; // All transactions for calculation
  selectedMonth: string; // "YYYY-MM"
  onMonthChange: (month: string) => void;
}

export default function MonthlySummary({ transactions, selectedMonth, onMonthChange }: MonthlySummaryProps) {
  // 1. Get unique months list for selectors
  const getUniqueMonths = () => {
    const monthsSet = new Set<string>();
    // Make sure current selectedMonth is always in the options
    monthsSet.add(selectedMonth);
    transactions.forEach((t) => {
      if (t.month) {
        monthsSet.add(t.month);
      }
    });
    return Array.from(monthsSet).sort((a, b) => b.localeCompare(a));
  };

  const monthsList = getUniqueMonths();

  // 2. Aggregate data for selected month
  const getSelectedMonthStats = () => {
    let income = 0;
    let expense = 0;
    const catExpensesMap: { [cat: string]: number } = {};
    const catIncomesMap: { [cat: string]: number } = {};

    transactions.forEach((t) => {
      if (t.month === selectedMonth) {
        if (t.type === "income") {
          income += t.amount;
          catIncomesMap[t.category] = (catIncomesMap[t.category] || 0) + t.amount;
        } else {
          expense += t.amount;
          catExpensesMap[t.category] = (catExpensesMap[t.category] || 0) + t.amount;
        }
      }
    });

    return {
      income,
      expense,
      profit: income - expense,
      catExpenses: catExpensesMap,
      catIncomes: catIncomesMap,
    };
  };

  const { income, expense, profit, catExpenses, catIncomes } = getSelectedMonthStats();

  // 3. Aggregate historical monthly summaries (to show comparison trends)
  const getHistoricalMonthlySummaries = (): MonthSummary[] => {
    const monthMap: { [month: string]: { income: number; expense: number } } = {};

    transactions.forEach((t) => {
      if (!monthMap[t.month]) {
        monthMap[t.month] = { income: 0, expense: 0 };
      }
      if (t.type === "income") {
        monthMap[t.month].income += t.amount;
      } else {
        monthMap[t.month].expense += t.amount;
      }
    });

    return Object.keys(monthMap)
      .map((m) => {
        const { income: inc, expense: exp } = monthMap[m];
        return {
          month: m,
          income: inc,
          expense: exp,
          profit: inc - exp,
        };
      })
      .sort((a, b) => b.month.localeCompare(a.month)); // Newest month first
  };

  const historicalSummaries = getHistoricalMonthlySummaries();

  // Helpers
  const formatCurrency = (val: number) => {
    return val.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + " ฿";
  };

  const formatThaiMonthName = (monthStr: string) => {
    try {
      const parts = monthStr.split("-");
      if (parts.length !== 2) return monthStr;
      const year = parseInt(parts[0]) + 543; // BE Year
      const monthsThai = [
        "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
        "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
      ];
      const monthLabel = monthsThai[parseInt(parts[1]) - 1];
      return `${monthLabel} ${year}`;
    } catch {
      return monthStr;
    }
  };

  // Safe category color & Thai name fetchers
  const getCategoryMeta = (type: "income" | "expense", value: string) => {
    const found = CATEGORIES[type].find((c) => c.value === value);
    return {
      label: found ? found.label : value,
      color: found ? found.color : "bg-slate-400",
    };
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards & Month Selector */}
      <div id="monthly_top_stats" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 id="monthly_overview_title" className="text-base font-bold text-slate-800 flex items-center gap-2">
              <CalendarRange size={18} className="text-emerald-500" />
              <span>สรุปภาพรวมรายเดือน (Monthly Overview)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">เลือกเดือนเพื่อดูรายละเอียด รายรับ รายจ่าย และผลกำไร</p>
          </div>

          {/* Month Selector dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">ประจำเดือน:</span>
            <select
              id="month_selector"
              value={selectedMonth}
              onChange={(e) => onMonthChange(e.target.value)}
              className="py-1.5 px-3 bg-slate-50 border border-slate-100 hover:bg-slate-100 focus:bg-white text-slate-700 text-xs font-semibold rounded-lg outline-none transition cursor-pointer"
            >
              {monthsList.map((m) => (
                <option key={m} value={m}>
                  {formatThaiMonthName(m)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Triple Bento Box Stats */}
        <div id="monthly_bento_grid" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Income Box */}
          <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100/50 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-100">
              <TrendingUp size={20} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">รายรับทั้งหมด</span>
              <span id="monthly_total_income" className="text-lg font-extrabold text-emerald-600 font-mono">
                +{formatCurrency(income)}
              </span>
            </div>
          </div>

          {/* Expense Box */}
          <div className="p-4 rounded-xl bg-rose-50/50 border border-rose-100/50 flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-sm shadow-rose-100">
              <TrendingDown size={20} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">รายจ่ายทั้งหมด</span>
              <span id="monthly_total_expense" className="text-lg font-extrabold text-rose-600 font-mono">
                -{formatCurrency(expense)}
              </span>
            </div>
          </div>

          {/* Profit/Savings Box */}
          <div className={`p-4 rounded-xl border flex items-center gap-4 ${
            profit >= 0 
              ? "bg-slate-50/60 border-slate-100" 
              : "bg-red-50/30 border-red-100"
          }`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
              profit >= 0 
                ? "bg-slate-800 text-white shadow-slate-100" 
                : "bg-red-600 text-white shadow-red-100"
            }`}>
              <BarChart3 size={18} />
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">กำไรสุทธิคงเหลือ</span>
              <span id="monthly_total_profit" className={`text-lg font-extrabold font-mono ${
                profit >= 0 ? "text-slate-800" : "text-rose-600"
              }`}>
                {profit >= 0 ? "+" : ""}
                {formatCurrency(profit)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Breakdowns (Visual Bars) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Income by category */}
        <div id="income_categories_card" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <PieChart size={16} className="text-emerald-500" />
            <h3 className="text-sm font-bold text-slate-800">สัดส่วนรายรับ (Income Distribution)</h3>
          </div>

          {Object.keys(catIncomes).length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">ไม่มีข้อมูลรายรับในเดือนนี้</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(catIncomes)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, val]) => {
                  const { label, color } = getCategoryMeta("income", cat);
                  const percent = income > 0 ? (val / income) * 100 : 0;
                  return (
                    <div key={cat} id={`cat_income_${cat}`} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2.5 h-2.5 rounded ${color} inline-block`}></span>
                          {label}
                        </span>
                        <span className="font-mono">{formatCurrency(val)} ({percent.toFixed(1)}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${color}`}
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>

        {/* Expense by category */}
        <div id="expense_categories_card" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <Layers size={16} className="text-rose-500" />
            <h3 className="text-sm font-bold text-slate-800">สัดส่วนรายจ่าย (Expense Distribution)</h3>
          </div>

          {Object.keys(catExpenses).length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-8">ไม่มีข้อมูลรายจ่ายในเดือนนี้</p>
          ) : (
            <div className="space-y-4">
              {Object.entries(catExpenses)
                .sort((a, b) => b[1] - a[1])
                .map(([cat, val]) => {
                  const { label, color } = getCategoryMeta("expense", cat);
                  const percent = expense > 0 ? (val / expense) * 100 : 0;
                  return (
                    <div key={cat} id={`cat_expense_${cat}`} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-slate-700">
                        <span className="flex items-center gap-1.5">
                          <span className={`w-2.5 h-2.5 rounded ${color} inline-block`}></span>
                          {label}
                        </span>
                        <span className="font-mono">{formatCurrency(val)} ({percent.toFixed(1)}%)</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${color}`}
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>

      {/* Historical Monthly Ledger comparison */}
      <div id="monthly_history_card" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
        <h3 id="monthly_history_title" className="text-sm font-bold text-slate-800 mb-5">ประวัติและยอดรวบรวมแต่ละเดือน (Monthly Profit History)</h3>

        {historicalSummaries.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-6">ไม่มีประวัติยอดรวบรวม</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3 font-medium">เดือน</th>
                  <th className="pb-3 text-right font-medium">รายรับรวม</th>
                  <th className="pb-3 text-right font-medium">รายจ่ายรวม</th>
                  <th className="pb-3 text-right font-medium">ยอดกำไรสุทธิ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-xs">
                {historicalSummaries.map((h) => {
                  const isProfit = h.profit >= 0;
                  return (
                    <tr key={h.month} className="hover:bg-slate-50/40">
                      <td className="py-3 font-bold text-slate-700">
                        {formatThaiMonthName(h.month)}
                      </td>
                      <td className="py-3 text-right font-mono text-emerald-600 font-semibold">
                        +{h.income.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿
                      </td>
                      <td className="py-3 text-right font-mono text-rose-600 font-semibold">
                        -{h.expense.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿
                      </td>
                      <td className={`py-3 text-right font-mono font-extrabold ${
                        isProfit ? "text-emerald-600" : "text-rose-600"
                      }`}>
                        {isProfit ? "+" : ""}
                        {h.profit.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
