import React, { useState } from "react";
import { Transaction, DaySummary } from "../types";
import { Calendar, ChevronDown, ChevronUp, Plus, TrendingUp, TrendingDown, ArrowRightLeft } from "lucide-react";

interface DailySummaryProps {
  transactions: Transaction[];
}

export default function DailySummary({ transactions }: DailySummaryProps) {
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  // Group transactions by date
  const getDailySummaries = (): DaySummary[] => {
    const dailyMap: { [date: string]: { income: number; expense: number } } = {};

    transactions.forEach((t) => {
      if (!dailyMap[t.date]) {
        dailyMap[t.date] = { income: 0, expense: 0 };
      }
      if (t.type === "income") {
        dailyMap[t.date].income += t.amount;
      } else {
        dailyMap[t.date].expense += t.amount;
      }
    });

    // Convert map to array and sort by date descending
    return Object.keys(dailyMap)
      .map((date) => {
        const { income, expense } = dailyMap[date];
        return {
          date,
          income,
          expense,
          profit: income - expense,
        };
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  };

  const dailySummaries = getDailySummaries();

  const toggleDayExpanded = (date: string) => {
    setExpandedDay(expandedDay === date ? null : date);
  };

  const formatCurrency = (value: number) => {
    const formatted = Math.abs(value).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `${value < 0 ? "-" : ""}${formatted} ฿`;
  };

  // Helper to format Thai date nicely e.g., "4 กรกฎาคม 2026"
  const formatThaiDate = (dateStr: string) => {
    try {
      const parts = dateStr.split("-");
      if (parts.length !== 3) return dateStr;
      const year = parseInt(parts[0]) + 543; // Buddhist Era
      const day = parseInt(parts[2]);
      const monthsThai = [
        "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.",
        "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."
      ];
      const monthLabel = monthsThai[parseInt(parts[1]) - 1];
      return `${day} ${monthLabel} ${year}`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div id="daily_summary_card" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 id="daily_summary_title" className="text-base font-bold text-slate-800">สรุปกำไรรายวัน (Daily Profit)</h2>
          <p className="text-xs text-slate-400 mt-0.5">คำนวณและสรุปยอดเงินคงเหลือสุทธิของแต่ละวัน</p>
        </div>
        <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-500">
          <Calendar size={16} />
        </div>
      </div>

      {dailySummaries.length === 0 ? (
        <div id="empty_daily_state" className="text-center py-12 text-slate-400 text-xs">
          ไม่มีข้อมูลการบันทึกของช่วงเวลานี้
        </div>
      ) : (
        <div id="daily_summaries_list" className="space-y-3 max-h-[500px] overflow-y-auto pr-1 -mr-1">
          {dailySummaries.map((day) => {
            const isExpanded = expandedDay === day.date;
            const dayTransactions = transactions.filter((t) => t.date === day.date);
            const isProfit = day.profit >= 0;

            return (
              <div
                key={day.date}
                id={`daily_item_${day.date}`}
                className={`border rounded-xl transition duration-150 overflow-hidden ${
                  isExpanded
                    ? "border-slate-200 bg-slate-50/20"
                    : "border-slate-100 hover:border-slate-200 bg-white"
                }`}
              >
                {/* Accordion Header */}
                <button
                  onClick={() => toggleDayExpanded(day.date)}
                  className="w-full text-left p-4 flex items-center justify-between focus:outline-none"
                >
                  <div className="flex items-center gap-3">
                    {/* Visual Status Indicator */}
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        isProfit 
                          ? "bg-emerald-50 text-emerald-600" 
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {isProfit ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    </div>

                    <div>
                      <div className="text-xs font-bold text-slate-800 font-sans">
                        {formatThaiDate(day.date)}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {dayTransactions.length} รายการ
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Profit Display */}
                    <div className="text-right">
                      <div
                        id={`daily_profit_${day.date}`}
                        className={`text-sm font-bold font-mono ${
                          isProfit ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {isProfit ? "+" : ""}
                        {formatCurrency(day.profit)}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">กำไรสุทธิ</div>
                    </div>

                    {isExpanded ? (
                      <ChevronUp size={16} className="text-slate-400" />
                    ) : (
                      <ChevronDown size={16} className="text-slate-400" />
                    )}
                  </div>
                </button>

                {/* Collapsible Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-1 border-t border-slate-100 bg-slate-50/30">
                    <div className="grid grid-cols-2 gap-4 mb-3 pb-3 border-b border-slate-100 text-xs">
                      <div className="bg-white p-2.5 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-medium block">รายรับรวม</span>
                        <span className="text-xs font-bold text-emerald-600 font-mono">
                          +{formatCurrency(day.income)}
                        </span>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 font-medium block">รายจ่ายรวม</span>
                        <span className="text-xs font-bold text-rose-600 font-mono">
                          -{formatCurrency(day.expense)}
                        </span>
                      </div>
                    </div>

                    {/* Breakdown of items */}
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                        รายละเอียดรายการ
                      </div>
                      {dayTransactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="flex items-center justify-between text-xs py-1.5 px-2 bg-white rounded border border-slate-50"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                tx.type === "income" ? "bg-emerald-500" : "bg-rose-500"
                              }`}
                            ></span>
                            <span className="text-slate-600 font-medium line-clamp-1">
                              {tx.description || tx.category}
                            </span>
                          </div>
                          <span
                            className={`font-semibold font-mono ${
                              tx.type === "income" ? "text-emerald-600" : "text-rose-600"
                            }`}
                          >
                            {tx.type === "income" ? "+" : "-"}
                            {tx.amount.toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })} ฿
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
