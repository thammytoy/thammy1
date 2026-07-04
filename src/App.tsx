import React, { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, query, where, onSnapshot, addDoc, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { Transaction } from "./types";

import Login from "./components/Login";
import Navbar from "./components/Navbar";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";
import DailySummary from "./components/DailySummary";
import MonthlySummary from "./components/MonthlySummary";

import { Wallet, Calendar, ListFilter, BarChart4, Sparkles, TrendingUp, TrendingDown, Info } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [isDemo, setIsDemo] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Active Tab: "transactions" | "daily" | "monthly"
  const [activeTab, setActiveTab] = useState<"transactions" | "daily" | "monthly">("transactions");

  // Selected Month for analysis (defaults to current month "YYYY-MM")
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        setIsDemo(firebaseUser.isAnonymous);
        setLoading(false);
      } else {
        // Check if there is local localStorage session for demo
        const localSession = localStorage.getItem("thammy1_demo_session");
        if (localSession === "active") {
          setIsDemo(true);
          setUser({ uid: "demo-user-local", displayName: "ผู้ใช้งานทดลอง", email: "demo@thammy1.local" });
        } else {
          setUser(null);
          setIsDemo(false);
        }
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Listen / Fetch Transactions from Firestore or LocalStorage
  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }

    // 1. If it's a local demo session (without real anonymous sign-in)
    if (isDemo && user.uid === "demo-user-local") {
      const loadLocalTransactions = () => {
        const stored = localStorage.getItem("thammy1_demo_transactions");
        if (stored) {
          try {
            setTransactions(JSON.parse(stored));
          } catch (e) {
            console.error("Error reading mock transactions:", e);
            setTransactions([]);
          }
        } else {
          // Seed with some elegant starting data so the dashboard is gorgeous out of the box!
          const d = new Date();
          const curMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
          const curDay = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
          
          const prevDay = new Date();
          prevDay.setDate(prevDay.getDate() - 1);
          const prevDayStr = `${prevDay.getFullYear()}-${String(prevDay.getMonth() + 1).padStart(2, "0")}-${String(prevDay.getDate()).padStart(2, "0")}`;

          const seedData: Transaction[] = [
            {
              id: "seed-1",
              userId: "demo-user-local",
              type: "income",
              amount: 25000,
              category: "Salary",
              description: "เงินเดือนประจำเดือน",
              date: prevDayStr,
              month: curMonth,
              createdAt: new Date().toISOString(),
            },
            {
              id: "seed-2",
              userId: "demo-user-local",
              type: "expense",
              amount: 1200,
              category: "Utilities",
              description: "ค่าไฟเดือนนี้",
              date: prevDayStr,
              month: curMonth,
              createdAt: new Date().toISOString(),
            },
            {
              id: "seed-3",
              userId: "demo-user-local",
              type: "expense",
              amount: 150,
              category: "Food",
              description: "ข้าวมันไก่และน้ำดื่ม",
              date: curDay,
              month: curMonth,
              createdAt: new Date().toISOString(),
            },
            {
              id: "seed-4",
              userId: "demo-user-local",
              type: "income",
              amount: 3500,
              category: "Business",
              description: "ขายของออนไลน์",
              date: curDay,
              month: curMonth,
              createdAt: new Date().toISOString(),
            },
          ];
          localStorage.setItem("thammy1_demo_transactions", JSON.stringify(seedData));
          setTransactions(seedData);
        }
      };

      loadLocalTransactions();

      // Listen for local changes
      const handleStorageChange = () => {
        loadLocalTransactions();
      };
      window.addEventListener("storage", handleStorageChange);
      return () => window.removeEventListener("storage", handleStorageChange);
    }

    // 2. Real Firestore listener
    const txCollection = collection(db, "transactions");
    // We filter by current userId. We sort client-side to avoid indexing exceptions!
    const q = query(txCollection, where("userId", "==", user.uid));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: Transaction[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          list.push({
            id: doc.id,
            userId: data.userId,
            type: data.type,
            amount: data.amount,
            category: data.category,
            description: data.description,
            date: data.date,
            month: data.month,
            createdAt: data.createdAt,
          });
        });

        // Client-side sort: Descending by date, then by createdAt
        list.sort((a, b) => {
          const dateCompare = b.date.localeCompare(a.date);
          if (dateCompare !== 0) return dateCompare;
          return b.createdAt.localeCompare(a.createdAt);
        });

        setTransactions(list);
      },
      (error) => {
        console.error("Firestore loading error:", error);
      }
    );

    return () => unsubscribe();
  }, [user, isDemo]);

  // Handle Demo/Guest Logins
  const handleLocalDemoLogin = () => {
    localStorage.setItem("thammy1_demo_session", "active");
    setIsDemo(true);
    setUser({ uid: "demo-user-local", displayName: "ผู้ใช้งานทดลอง", email: "demo@thammy1.local" });
  };

  const handleLogout = () => {
    localStorage.removeItem("thammy1_demo_session");
    setUser(null);
    setIsDemo(false);
  };

  // Add / Edit Save Handler
  const handleSaveTransaction = async (data: Omit<Transaction, "id" | "userId" | "createdAt">) => {
    if (!user) return;

    if (editingTransaction) {
      // EDIT MODE
      if (isDemo && user.uid === "demo-user-local") {
        const updated = transactions.map((t) =>
          t.id === editingTransaction.id
            ? { ...t, ...data }
            : t
        );
        localStorage.setItem("thammy1_demo_transactions", JSON.stringify(updated));
        setTransactions(updated);
      } else {
        const docRef = doc(db, "transactions", editingTransaction.id);
        await updateDoc(docRef, { ...data });
      }
      setEditingTransaction(null);
    } else {
      // ADD MODE
      const newTx = {
        userId: user.uid,
        ...data,
        createdAt: new Date().toISOString(),
      };

      if (isDemo && user.uid === "demo-user-local") {
        const currentList = [...transactions];
        const withNew = [
          { id: "local-" + Date.now(), ...newTx },
          ...currentList,
        ];
        localStorage.setItem("thammy1_demo_transactions", JSON.stringify(withNew));
        setTransactions(withNew);
      } else {
        await addDoc(collection(db, "transactions"), newTx);
      }
    }
  };

  // Delete Handler
  const handleDeleteTransaction = async (id: string) => {
    if (!window.confirm("คุณต้องการลบรายการนี้ใช่หรือไม่?")) return;

    if (isDemo && user.uid === "demo-user-local") {
      const filtered = transactions.filter((t) => t.id !== id);
      localStorage.setItem("thammy1_demo_transactions", JSON.stringify(filtered));
      setTransactions(filtered);
    } else {
      const docRef = doc(db, "transactions", id);
      await deleteDoc(docRef);
    }

    // Cancel edit if deleting the editing item
    if (editingTransaction && editingTransaction.id === id) {
      setEditingTransaction(null);
    }
  };

  // Trigger editing a transaction
  const handleStartEdit = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    // Scroll form into view on mobile
    const formElement = document.getElementById("transaction_form_card");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Filter transaction lists dynamically for current selected month
  const currentMonthTransactions = transactions.filter((t) => t.month === selectedMonth);

  // Overall statistics for summary highlights
  const totalMonthIncome = currentMonthTransactions
    .filter((t) => t.type === "income")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalMonthExpense = currentMonthTransactions
    .filter((t) => t.type === "expense")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalMonthProfit = totalMonthIncome - totalMonthExpense;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs font-semibold text-slate-500 font-sans">กำลังเตรียมระบบบัญชีของคุณ...</p>
      </div>
    );
  }

  if (!user) {
    return <Login onDemoLogin={handleLocalDemoLogin} />;
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      {/* Navigation Header */}
      <Navbar user={user} isDemo={isDemo} onLogout={handleLogout} />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Monthly Quick Highlights bar */}
        <div id="quick_highlights_banner" className="mb-8 p-4 bg-slate-900 text-white rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md shadow-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-inner">
              <Wallet size={20} />
            </div>
            <div>
              <h3 className="text-sm font-bold">ยอดคงเหลือสุทธิเดือนนี้</h3>
              <p className="text-[10px] text-slate-400 font-mono">สรุปประมวลผลระบบของ Thammy1 Ledger</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block uppercase tracking-wider">กำไรสะสม</span>
              <span id="banner_balance" className={`text-xl font-black font-mono ${totalMonthProfit >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                {totalMonthProfit >= 0 ? "+" : ""}
                {totalMonthProfit.toLocaleString(undefined, { minimumFractionDigits: 2 })} ฿
              </span>
            </div>
          </div>
        </div>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (Forms and Inputs) */}
          <div className="lg:col-span-4 space-y-6">
            <TransactionForm
              onSave={handleSaveTransaction}
              editingTransaction={editingTransaction}
              onCancelEdit={() => setEditingTransaction(null)}
            />

            {/* Quick Informational Notice */}
            <div className="p-4 bg-white rounded-xl border border-slate-100 text-xs text-slate-500 leading-relaxed flex items-start gap-2.5 shadow-xs">
              <Info className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
              <div>
                <strong>คำแนะนำการใช้งาน:</strong> บันทึกรายรับ (เงินสีเขียว) และรายจ่าย (เงินสีแดง) ของท่านได้ตลอดเวลา ระบบจะคำนวณกำไรสุทธิรายวันและรวบรวมเป็นรายเดือนให้โดยอัตโนมัติแบบเรียลไทม์
              </div>
            </div>
          </div>

          {/* Right Column (Tabs & Analytical Views) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* View Mode Tabs Selector */}
            <div id="workspace_tab_bar" className="flex items-center gap-1.5 p-1 bg-white rounded-xl border border-slate-100 shadow-xs max-w-md">
              <button
                id="tab_transactions_btn"
                onClick={() => setActiveTab("transactions")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-lg transition duration-150 ${
                  activeTab === "transactions"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <ListFilter size={14} />
                <span>รายการธุรกรรม</span>
              </button>
              
              <button
                id="tab_daily_btn"
                onClick={() => setActiveTab("daily")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-lg transition duration-150 ${
                  activeTab === "daily"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Calendar size={14} />
                <span>กำไรรายวัน</span>
              </button>

              <button
                id="tab_monthly_btn"
                onClick={() => setActiveTab("monthly")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 text-xs font-bold rounded-lg transition duration-150 ${
                  activeTab === "monthly"
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <BarChart4 size={14} />
                <span>รวบรวมรายเดือน</span>
              </button>
            </div>

            {/* Render Selected View */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="focus:outline-none"
              >
                {activeTab === "transactions" && (
                  <TransactionList
                    transactions={currentMonthTransactions}
                    onDelete={handleDeleteTransaction}
                    onEdit={handleStartEdit}
                  />
                )}

                {activeTab === "daily" && (
                  <DailySummary
                    transactions={currentMonthTransactions}
                  />
                )}

                {activeTab === "monthly" && (
                  <MonthlySummary
                    transactions={transactions}
                    selectedMonth={selectedMonth}
                    onMonthChange={setSelectedMonth}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

        </div>
      </main>

      {/* Humble App Footer */}
      <footer className="bg-white border-t border-slate-100 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 Thammy1 Ledger. ข้อมูลทั้งหมดถูกจัดเก็บอย่างปลอดภัยบน Firebase Firestore</p>
        </div>
      </footer>
    </div>
  );
}
