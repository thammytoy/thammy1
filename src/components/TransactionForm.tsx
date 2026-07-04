import React, { useState, useEffect } from "react";
import { CATEGORIES, Transaction } from "../types";
import { PlusCircle, Edit, Calendar, Tag, FileText, Check, X, CreditCard } from "lucide-react";

interface TransactionFormProps {
  onSave: (transactionData: Omit<Transaction, "id" | "userId" | "createdAt">) => Promise<void>;
  editingTransaction?: Transaction | null;
  onCancelEdit?: () => void;
}

export default function TransactionForm({ onSave, editingTransaction, onCancelEdit }: TransactionFormProps) {
  const getTodayString = () => {
    const today = new Date();
    // Format YYYY-MM-DD correctly reflecting local timezone
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const [type, setType] = useState<"income" | "expense">("expense");
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [date, setDate] = useState<string>(getTodayString());
  const [description, setDescription] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Sync with editing transaction
  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setDate(editingTransaction.date);
      setDescription(editingTransaction.description || "");
    } else {
      resetForm();
    }
  }, [editingTransaction]);

  // Handle changing type
  const handleTypeChange = (newType: "income" | "expense") => {
    setType(newType);
    // Auto-select first category for the new type
    const defaultCat = CATEGORIES[newType][0]?.value || "";
    setCategory(defaultCat);
  };

  // Reset helper
  const resetForm = () => {
    setType("expense");
    setAmount("");
    setCategory(CATEGORIES.expense[0]?.value || "");
    setDate(getTodayString());
    setDescription("");
    setError(null);
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Form validations
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("กรุณากรอกจำนวนเงินให้ถูกต้อง (ต้องมากกว่า 0)");
      return;
    }

    if (!category) {
      setError("กรุณาเลือกหมวดหมู่");
      return;
    }

    if (!date) {
      setError("กรุณาเลือกวันที่");
      return;
    }

    // Month derivation: YYYY-MM
    const month = date.substring(0, 7);

    setLoading(true);
    try {
      await onSave({
        type,
        amount: numAmount,
        category,
        date,
        month,
        description: description.trim(),
      });
      resetForm();
      if (onCancelEdit) onCancelEdit();
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="transaction_form_card" className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 id="form_title" className="text-base font-bold text-slate-800 flex items-center gap-2">
          {editingTransaction ? (
            <>
              <Edit size={18} className="text-amber-500" />
              <span>แก้ไขรายการ</span>
            </>
          ) : (
            <>
              <PlusCircle size={18} className="text-emerald-500" />
              <span>เพิ่มรายการใหม่</span>
            </>
          )}
        </h2>
        {editingTransaction && onCancelEdit && (
          <button
            id="cancel_edit_btn"
            onClick={onCancelEdit}
            className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1 bg-slate-50 hover:bg-slate-100 py-1 px-2.5 rounded-lg transition"
          >
            <X size={14} />
            <span>ยกเลิกการแก้ไข</span>
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Type Toggle */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">ประเภทรายการ</label>
          <div id="type_toggle_group" className="grid grid-cols-2 gap-2 bg-slate-50 p-1 rounded-xl">
            <button
              type="button"
              id="type_expense_btn"
              onClick={() => handleTypeChange("expense")}
              className={`py-2 px-3 text-sm font-medium rounded-lg transition duration-150 ${
                type === "expense"
                  ? "bg-rose-500 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              รายจ่าย (Expense)
            </button>
            <button
              type="button"
              id="type_income_btn"
              onClick={() => handleTypeChange("income")}
              className={`py-2 px-3 text-sm font-medium rounded-lg transition duration-150 ${
                type === "income"
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              รายรับ (Income)
            </button>
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">จำนวนเงิน (บาท)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <CreditCard size={16} />
            </div>
            <input
              type="number"
              step="any"
              id="amount_input"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
              className="pl-10 w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 font-semibold border border-transparent focus:border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition"
            />
          </div>
        </div>

        {/* Category Select */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">หมวดหมู่</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Tag size={16} />
            </div>
            <select
              id="category_select"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="pl-10 w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 border border-transparent focus:border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition appearance-none cursor-pointer"
            >
              <option value="" disabled>เลือกหมวดหมู่</option>
              {CATEGORIES[type].map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Date Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">วันที่ทำรายการ</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Calendar size={16} />
            </div>
            <input
              type="date"
              id="date_input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="pl-10 w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 border border-transparent focus:border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition cursor-pointer"
            />
          </div>
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">รายละเอียดเพิ่มเติม (ไม่บังคับ)</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <FileText size={16} />
            </div>
            <input
              type="text"
              id="description_input"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="เช่น ซื้อกาแฟเช้า, เงินเดือนออก"
              className="pl-10 w-full py-2.5 px-4 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-slate-800 border border-transparent focus:border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-emerald-500/10 transition"
            />
          </div>
        </div>

        {/* Error Notification */}
        {error && (
          <div id="form_error_alert" className="p-3 bg-rose-50 border border-rose-100 text-xs text-rose-600 rounded-xl">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          id="save_transaction_btn"
          disabled={loading}
          className={`w-full py-3 px-4 flex items-center justify-center gap-2 text-white font-medium rounded-xl shadow-sm transition duration-150 outline-none focus:ring-4 focus:ring-emerald-500/10 disabled:opacity-50 ${
            type === "income" 
              ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-100" 
              : "bg-rose-500 hover:bg-rose-600 shadow-rose-100"
          }`}
        >
          {loading ? (
            <span>กำลังบันทึก...</span>
          ) : (
            <>
              <Check size={18} />
              <span>{editingTransaction ? "บันทึกการแก้ไข" : "บันทึกข้อมูล"}</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
}
