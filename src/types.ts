export interface Transaction {
  id: string;
  userId: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  description?: string;
  date: string; // Format: "YYYY-MM-DD"
  month: string; // Format: "YYYY-MM"
  createdAt: string; // ISO String
}

export interface DaySummary {
  date: string;
  income: number;
  expense: number;
  profit: number;
}

export interface MonthSummary {
  month: string; // Format: "YYYY-MM"
  income: number;
  expense: number;
  profit: number;
}

export const CATEGORIES = {
  income: [
    { value: "Salary", label: "เงินเดือน", color: "bg-emerald-500", text: "text-emerald-500" },
    { value: "Business", label: "ธุรกิจ/ขายของ", color: "bg-teal-500", text: "text-teal-500" },
    { value: "Investment", label: "การลงทุน", color: "bg-cyan-500", text: "text-cyan-500" },
    { value: "Allowance", label: "ค่าขนม/เบี้ยเลี้ยง", color: "bg-sky-500", text: "text-sky-500" },
    { value: "Gift", label: "ของขวัญ/รางวัล", color: "bg-indigo-500", text: "text-indigo-500" },
    { value: "Others", label: "อื่นๆ", color: "bg-slate-500", text: "text-slate-500" },
  ],
  expense: [
    { value: "Food", label: "อาหารและเครื่องดื่ม", color: "bg-rose-500", text: "text-rose-500" },
    { value: "Shopping", label: "ช้อปปิ้ง", color: "bg-pink-500", text: "text-pink-500" },
    { value: "Transport", label: "การเดินทาง", color: "bg-amber-500", text: "text-amber-500" },
    { value: "Utilities", label: "ค่าน้ำ/ค่าไฟ/อินเทอร์เน็ต", color: "bg-orange-500", text: "text-orange-500" },
    { value: "Accommodation", label: "ค่าที่พัก/บ้าน", color: "bg-red-500", text: "text-red-500" },
    { value: "Entertainment", label: "ความบันเทิง", color: "bg-purple-500", text: "text-purple-500" },
    { value: "Health", label: "สุขภาพ/รักษาพยาบาล", color: "bg-lime-500", text: "text-lime-500" },
    { value: "Others", label: "อื่นๆ", color: "bg-slate-500", text: "text-slate-500" },
  ],
};
