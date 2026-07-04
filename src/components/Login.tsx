import React, { useState } from "react";
import { signInWithPopup, signInAnonymously } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import { Wallet, LogIn, Sparkles, HelpCircle, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface LoginProps {
  onDemoLogin: () => void;
}

export default function Login({ onDemoLogin }: LoginProps) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      console.error("Google login failed:", err);
      if (err.code === "auth/popup-blocked") {
        setError("เบราว์เซอร์บล็อกป็อปอัปของคุณ โปรดอนุญาตป็อปอัปหรือเปิดแท็บใหม่เพื่อเข้าใช้งาน");
      } else if (err.code === "auth/auth-domain-config-required" || err.message?.includes("iframe")) {
        setError("ไม่สามารถเข้าสู่ระบบด้วย Google ภายในเฟรมตัวอย่างได้โดยตรง โปรดคลิก 'ปุ่มเปิดในแท็บใหม่' ด้านขวาบน หรือใช้ 'โหมดทดลองใช้งาน' ด้านล่าง");
      } else {
        setError("ไม่สามารถเข้าสู่ระบบได้: " + (err.message || "ข้อผิดพลาดที่ไม่ทราบสาเหตุ"));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAnonymousLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInAnonymously(auth);
    } catch (err: any) {
      console.error("Anonymous login failed, falling back to client-only demo state:", err);
      // If anonymous login is also disabled or fails, call our local state fallback
      onDemoLogin();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="login_container" className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl shadow-slate-100 border border-slate-100 p-8 flex flex-col items-center text-center"
      >
        {/* App Logo */}
        <div id="login_logo_badge" className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner mb-6">
          <Wallet size={36} className="stroke-[1.75]" />
        </div>

        {/* Headings */}
        <h1 id="login_title" className="text-2xl font-bold tracking-tight text-slate-900 font-sans mb-2">
          บันทึกรายรับรายจ่าย
        </h1>
        <p id="login_subtitle" className="text-sm text-slate-500 mb-8 max-w-xs">
          จัดการกระเป๋าเงินของคุณ สรุปยอดกำไรรายวัน และรวบรวมข้อมูลเป็นรายเดือนอย่างมีระเบียบ
        </p>

        {/* Error message */}
        {error && (
          <div id="login_error_alert" className="w-full mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-left text-xs text-rose-600 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="w-full space-y-3">
          <button
            id="google_signin_btn"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white hover:bg-slate-50 text-slate-700 font-medium rounded-xl border border-slate-200 transition duration-150 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 12-4.53z" fill="#EA4335" />
            </svg>
            <span>{loading ? "กำลังโหลด..." : "เข้าสู่ระบบด้วย Gmail / Google"}</span>
          </button>

          <div id="login_divider" className="flex items-center gap-3 my-4">
            <span className="h-[1px] w-full bg-slate-100"></span>
            <span className="text-xs text-slate-400 shrink-0 font-mono">หรือ</span>
            <span className="h-[1px] w-full bg-slate-100"></span>
          </div>

          <button
            id="demo_signin_btn"
            onClick={handleAnonymousLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-medium rounded-xl transition duration-150 shadow-sm shadow-emerald-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:opacity-50"
          >
            <Sparkles size={18} />
            <span>{loading ? "กำลังโหลด..." : "ทดลองใช้งานด่วน (Demo Mode)"}</span>
          </button>
        </div>

        {/* Tip section */}
        <div id="login_tips_box" className="mt-8 pt-6 border-t border-slate-100 text-left w-full text-xs text-slate-400 space-y-2">
          <div className="flex gap-2 items-start">
            <HelpCircle size={14} className="shrink-0 text-slate-300 mt-0.5" />
            <p>
              <strong>ข้อแนะนำ:</strong> หากคุณใช้งานในกรอบจำหน่าย (Preview iframe) ของ AI Studio ระบบป็อปอัปของ Google อาจทำงานได้ไม่สะดวก การใช้ <strong>โหมดทดลองใช้งาน</strong> จะเริ่มทำงานทันทีโดยไม่ต้องเข้าสู่ระบบจริง
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
