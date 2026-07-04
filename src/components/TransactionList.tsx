import React, { useState } from "react";
import { CATEGORIES, Transaction } from "../types";
import { Search, Filter, Trash2, Edit2, Wallet, Plus, AlertCircle, ArrowUpRight, ArrowDownLeft } from "lucide-react";

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => Promise<void>;
  onEdit: (transaction: Transaction) => void;
}

export default function TransactionList({ transactions, onDelete, onEdit }: TransactionListProps) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<"all" | "income" | "expense">("all");

  // Lookup label for category code
  const getCategoryLabelAndColor = (type: "income" | "expense", categoryVal: string) => {
    const list = CATEGORIES[type];
    const item = list.find((c) => c.value === categoryVal);
    return {
      label: item ? item.label : categoryVal,
      color: item ? item.color : "bg-slate-400",
      textColor: item ? item.text : "text-slate-400"
    };
  };

  // Filter & Search Logic
  const filteredTransactions = transactions.filter((t) => {
    // Type filter
    if (filterType !== "all" && t.type !== filterType) return false;
    
    // Search keyword
    if (search.trim() !== "") {
      const query = search.toLowerCase();
      const descMatch = (t.description || "").toLowerCase().includes(query);
      
      const { label } = getCategoryLabelAndColor(t.type, t.category);
      const catMatch = label.toLowerCase().includes(query) || t.category.toLowerCase().includes(query);
      
      return descMatch || catMatch;
    }
    
    return true;
  });

  return (
    <div id="transaction_list_card" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col h-full">
      {/* Header with Search and Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
        <h2 id="list_title" className="text-base font-bold text-slate-800">
          รายการธุรกรรมทั้งหมด ({filteredTransactions.length})
        </h2>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Search bar */}
          <div className="relative shrink-0 w-full sm:w-48">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search size={14} />
            </span>
            <input
              type="text"
              id="list_search_input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหา..."
              className="pl-8 w-full py-1.5 px-3 text-xs bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-700 border border-transparent focus:border-slate-200 rounded-lg outline-none focus:ring-4 focus:ring-emerald-500/10 transition"
            />
          </div>

          {/* Tab toggles */}
          <div id="list_type_filters" className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg">
            <button
              onClick={() => setFilterType("all")}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition ${
                filterType === "all"
                  ? "bg-white text-slate-800 shadow-xs"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              ทั้งหมด
            </button>
            <button
              onClick={() => setFilterType("income")}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition ${
                filterType === "income"
                  ? "bg-emerald-500 text-white shadow-xs"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              รายรับ
            </button>
            <button
              onClick={() => setFilterType("expense")}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition ${
                filterType === "expense"
                  ? "bg-rose-500 text-white shadow-xs"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              รายจ่าย
            </button>
          </div>
        </div>
      </div>

      {/* Transactions list */}
      <div className="overflow-y-auto max-h-[500px] flex-1 pr-1 -mr-1">
        {filteredTransactions.length === 0 ? (
          <div id="empty_list_state" className="flex flex-col items-center justify-center text-center py-16 px-4">
            <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mb-3">
              <AlertCircle size={20} />
            </div>
            <p className="text-sm font-semibold text-slate-600">ไม่พบรายการธุรกรรม</p>
            <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
              {search || filterType !== "all" 
                ? "ลองเปลี่ยนตัวกรองหรือคำค้นหาใหม่" 
                : "เพิ่มรายการแรกของคุณโดยใช้ฟอร์มซ้ายมือ"}
            </p>
          </div>
        ) : (
          <div id="transactions_scrollable_container" className="space-y-2.5">
            {filteredTransactions.map((t) => {
              const { label, color, textColor } = getCategoryLabelAndColor(t.type, t.category);
              const formattedAmount = t.amount.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              });

              return (
                <div
                  key={t.id}
                  id={`transaction_item_${t.id}`}
                  className="flex items-center justify-between p-3.5 bg-white hover:bg-slate-50/50 border border-slate-100 rounded-xl transition duration-150"
                >
                  <div className="flex items-center gap-3">
                    {/* Visual indicator (Income vs Expense) */}
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                        t.type === "income" 
                          ? "bg-emerald-50 text-emerald-600" 
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {t.type === "income" ? (
                        <ArrowUpRight size={16} className="stroke-[2.25]" />
                      ) : (
                        <ArrowDownLeft size={16} className="stroke-[2.25]" />
                      )}
                    </div>

                    {/* Transaction labels */}
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span id={`tx_description_${t.id}`} className="text-sm font-semibold text-slate-800 line-clamp-1">
                          {t.description || label}
                        </span>
                        <span
                          id={`tx_cat_badge_${t.id}`}
                          className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${color} bg-opacity-10 ${textColor}`}
                        >
                          {label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span id={`tx_date_${t.id}`} className="text-[11px] text-slate-400 font-mono">
                          {t.date}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right hand values & Actions */}
                  <div className="flex items-center gap-4 text-right">
                    <div className="flex flex-col">
                      <span
                        id={`tx_amount_${t.id}`}
                        className={`text-sm font-bold font-mono ${
                          t.type === "income" ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {t.type === "income" ? "+" : "-"}
                        {formattedAmount} ฿
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onEdit(t)}
                        title="แก้ไข"
                        id={`tx_edit_btn_${t.id}`}
                        className="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => onDelete(t.id)}
                        title="ลบ"
                        id={`tx_delete_btn_${t.id}`}
                        className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
