import React from "react";
import { Shield, UserCheck, LogIn, IndianRupee, Phone, MapPin } from "lucide-react";

interface HeaderProps {
  onNavigate: (view: "home" | "register" | "pay-fees" | "admin-login") => void;
  currentView: string;
}

export const Header: React.FC<HeaderProps> = ({ onNavigate, currentView }) => {
  return (
    <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md border-b border-amber-600/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Academy Name */}
          <div
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => onNavigate("home")}
          >
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-600 to-red-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Shield className="w-7 h-7 text-white" />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black tracking-wide text-white uppercase block leading-tight">
                VEERA <span className="text-amber-500">SILAMBAM</span>
              </span>
              <span className="text-xs text-amber-200/80 font-medium tracking-wider">
                TRADITIONAL TAMIL MARTIAL ARTS ACADEMY
              </span>
            </div>
          </div>

          {/* Navigation & Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              onClick={() => onNavigate("home")}
              className={`hidden sm:inline-block px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                currentView === "home"
                  ? "text-amber-400 bg-slate-800"
                  : "text-slate-300 hover:text-white hover:bg-slate-800"
              }`}
            >
              Home
            </button>

            <button
              onClick={() => onNavigate("pay-fees")}
              className={`flex items-center space-x-1.5 px-3 sm:px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                currentView === "pay-fees"
                  ? "bg-emerald-500 text-slate-950 shadow-md"
                  : "bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-700 text-emerald-300"
              }`}
            >
              <IndianRupee className="w-4 h-4" />
              <span>Pay Fees</span>
            </button>

            <button
              onClick={() => onNavigate("register")}
              className="flex items-center space-x-2 px-3 sm:px-4 py-2 text-sm font-semibold rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 shadow-md hover:shadow-lg transition-all"
            >
              <UserCheck className="w-4 h-4" />
              <span>Register</span>
            </button>

            <button
              onClick={() => onNavigate("admin-login")}
              className="flex items-center space-x-2 px-3 sm:px-4 py-2 text-sm font-medium rounded-lg border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 transition-colors"
            >
              <LogIn className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">Admin Login</span>
              <span className="sm:hidden">Login</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-amber-600 flex items-center justify-center text-white font-bold">
                VS
              </div>
              <span className="text-lg font-bold text-white tracking-wide">
                VEERA SILAMBAM ACADEMY
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Dedicated to preserving and promoting ancient Tamil martial arts, stick fencing,
              weapon systems, and physical discipline for students of all age groups.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-amber-400 mb-4">
              Training Disciplines
            </h4>
            <ul className="text-sm space-y-2 text-slate-300">
              <li>• Nedunkambu (Long Cane / Traditional Stick)</li>
              <li>• Maankombu (Maduvu / Deer Horns)</li>
              <li>• Surul Vaal (Flexible Spring Steel Blade)</li>
              <li>• Vaal & Kedayam (Sword & Shield)</li>
              <li>• Kaalvari & Adimurai (Footwork & Empty Hand Defense)</li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-amber-400 mb-4">
              Contact & Location
            </h4>
            <div className="text-sm space-y-3 text-slate-300">
              <div className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <span>12/4 East Car Street, Tirunelveli, Tamil Nadu 627006</span>
              </div>
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-amber-500 flex-shrink-0" />
                <span>+91 98765 43210 / +91 94433 22110</span>
              </div>
              <div className="pt-2 text-xs text-amber-200/70">
                Regular Batches: Morning 6:00 AM - 7:30 AM | Evening 5:30 PM - 7:00 PM
              </div>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Veera Silambam Academy. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Preserving 3,000+ Years of Traditional Martial Heritage</p>
        </div>
      </div>
    </footer>
  );
};
