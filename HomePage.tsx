import React from "react";
import {
  Shield,
  Award,
  Zap,
  Target,
  Users,
  Clock,
  MapPin,
  Phone,
  ChevronRight,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

interface HomePageProps {
  onNavigate: (view: "home" | "register" | "admin-login") => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="bg-slate-950 text-white min-h-screen">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-24 lg:pt-20 lg:pb-32 border-b border-amber-900/30">
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs sm:text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              <span>Authentic Traditional Tamil Weapon Martial Art</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white uppercase leading-none mb-6">
              MASTER THE ART OF <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-500 to-red-500">
                SILAMBAM
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 leading-relaxed mb-10 max-w-2xl mx-auto">
              Build speed, razor-sharp discipline, agility, and warrior focus through
              century-old Tamil stick rotation, footwork, and sacred weapon techniques.
            </p>

            {/* TWO PRIMARY BUTTONS */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => onNavigate("register")}
                className="w-full sm:w-auto px-8 py-4 text-base font-bold rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 shadow-xl hover:shadow-amber-500/25 transition-all flex items-center justify-center gap-2 group"
              >
                <span>Register for Classes</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate("admin-login")}
                className="w-full sm:w-auto px-8 py-4 text-base font-semibold rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-white transition-all flex items-center justify-center gap-2"
              >
                <span>Admin Login</span>
                <ChevronRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-12 text-xs sm:text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>Beginners to Advanced</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>State & National Level Training</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>Certified Belt Curriculum</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SILAMBAM & ACADEMY */}
      <section className="py-20 bg-slate-900/60 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-block text-amber-400 font-semibold tracking-wider text-xs uppercase mb-3">
                Ancient Heritage
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">
                Rooted in 3,000 Years of Tamil Valor and Grace
              </h2>
              <p className="text-slate-300 leading-relaxed mb-6">
                Silambam is an ancient weapon-based martial art from Tamil Nadu, referenced in
                Sangam literature as early as the 2nd century BCE. The bamboo staff (Nedunkambu)
                is rotated at lightning speeds, creating defensive shields and devastating counter-strikes.
              </p>
              <p className="text-slate-300 leading-relaxed mb-6">
                At <strong>Veera Silambam Academy</strong>, we uphold the true spirit of Gurukulam
                training. Students learn not only stick spins and weapon drills, but also respectful
                manners, posture balance, inner focus, and physical endurance.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                  <div className="text-2xl font-black text-amber-400">10+</div>
                  <div className="text-xs text-slate-400 uppercase font-semibold mt-1">
                    Belt Progression Stages
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700">
                  <div className="text-2xl font-black text-amber-400">100%</div>
                  <div className="text-xs text-slate-400 uppercase font-semibold mt-1">
                    Authentic Syllabus
                  </div>
                </div>
              </div>
            </div>

            {/* Highlights Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mb-4">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Self Defense & Agility</h3>
                <p className="text-sm text-slate-400">
                  Master rapid reflexes, body coordination, and empty-hand defense techniques (Adimurai).
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mb-4">
                  <Award className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Belt Ranking System</h3>
                <p className="text-sm text-slate-400">
                  Structured belt examinations from White Belt all the way to Master Black Belt.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
                  <Target className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Tournament Prep</h3>
                <p className="text-sm text-slate-400">
                  Intensive sparring and performance choreography for district, state, and national meets.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Weapons Mastery</h3>
                <p className="text-sm text-slate-400">
                  Advanced training in Maankombu, Surul Vaal, Vaal Veechu, and Double Sticks (Irattai Kambu).
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TRAINING BATCHES SECTION */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Regular Training Batches
            </h2>
            <p className="text-slate-400 text-base">
              Choose a batch schedule that fits your daily routine. Flexible options for school students and working adults.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 transition-all flex flex-col justify-between">
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Morning Batch
                </span>
                <h3 className="text-2xl font-bold text-white mt-4 mb-2">Morning Warriors</h3>
                <p className="text-slate-400 text-sm mb-6">
                  Perfect for school kids and early risers to energize their day with high vigor.
                </p>
                <div className="space-y-3 text-sm text-slate-300">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>06:00 AM - 07:30 AM</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-500" />
                    <span>Mon, Wed, Fri</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onNavigate("register")}
                className="mt-8 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-amber-600 hover:text-slate-950 text-white text-sm font-semibold transition-colors"
              >
                Enroll in Morning Batch
              </button>
            </div>

            <div className="p-8 rounded-2xl bg-slate-900/90 border-2 border-amber-500/40 relative shadow-xl shadow-amber-500/5 flex flex-col justify-between">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 text-xs font-extrabold uppercase">
                Most Popular
              </div>
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
                  Evening Batch
                </span>
                <h3 className="text-2xl font-bold text-white mt-4 mb-2">Evening Champions</h3>
                <p className="text-slate-400 text-sm mb-6">
                  Popular evening session with warmups, stick drills, footwork patterns, and partner sparring.
                </p>
                <div className="space-y-3 text-sm text-slate-300">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>05:30 PM - 07:00 PM</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-500" />
                    <span>Mon, Wed, Fri</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onNavigate("register")}
                className="mt-8 w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-bold shadow-md transition-colors"
              >
                Enroll in Evening Batch
              </button>
            </div>

            <div className="p-8 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 transition-all flex flex-col justify-between">
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  Weekend Special
                </span>
                <h3 className="text-2xl font-bold text-white mt-4 mb-2">Weekend Intensive</h3>
                <p className="text-slate-400 text-sm mb-6">
                  Extended weekend training sessions designed for students traveling from surrounding towns.
                </p>
                <div className="space-y-3 text-sm text-slate-300">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>07:00 AM - 09:30 AM</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-amber-500" />
                    <span>Saturday & Sunday</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onNavigate("register")}
                className="mt-8 w-full py-2.5 rounded-xl bg-slate-800 hover:bg-amber-600 hover:text-slate-950 text-white text-sm font-semibold transition-colors"
              >
                Enroll in Weekend Batch
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BELT PROGRESSION SECTION */}
      <section className="py-20 bg-slate-900/60 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
              Official Belt Progression
            </h2>
            <p className="text-slate-400 text-sm">
              Recognized grading from foundation to master instructor rank.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 max-w-4xl mx-auto text-center">
            {[
              { belt: "White", color: "bg-white text-slate-900 border-slate-300" },
              { belt: "Yellow", color: "bg-yellow-400 text-slate-950 border-yellow-500" },
              { belt: "Yellow & Green", color: "bg-yellow-200 text-emerald-900 border-emerald-400" },
              { belt: "Green", color: "bg-emerald-500 text-white border-emerald-600" },
              { belt: "Green & Blue", color: "bg-teal-500 text-white border-teal-600" },
              { belt: "Blue", color: "bg-blue-600 text-white border-blue-700" },
              { belt: "Blue & Red", color: "bg-indigo-600 text-white border-indigo-700" },
              { belt: "Red", color: "bg-red-600 text-white border-red-700" },
              { belt: "Red & Black", color: "bg-rose-900 text-white border-rose-950" },
              { belt: "Black", color: "bg-slate-950 text-amber-400 border-amber-500 font-bold" },
            ].map((item, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl border text-xs sm:text-sm font-semibold shadow-sm flex items-center justify-center gap-1.5 ${item.color}`}
              >
                <span>{item.belt}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LOCATION & CALL TO ACTION */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-amber-600/20 via-slate-900 to-slate-900 border border-amber-500/30 p-8 sm:p-12 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Ready to Begin the Silambam Journey?
            </h2>
            <p className="text-slate-300 text-base max-w-2xl mx-auto mb-8">
              Admissions are open for boys, girls, youth, and adults. Register online today and get your Student ID immediately.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => onNavigate("register")}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold shadow-lg transition-all"
              >
                Fill Student Registration Form
              </button>
              <div className="flex items-center gap-2 text-slate-300 text-sm">
                <Phone className="w-4 h-4 text-amber-400" />
                <span>Inquiries: +91 98765 43210</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
