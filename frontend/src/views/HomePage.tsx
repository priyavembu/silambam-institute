import React, { useState, useEffect } from "react";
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
  ChevronLeft,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Calendar,
  CreditCard,
  Briefcase,
  Flame,
  Dumbbell,
  Compass,
} from "lucide-react";

interface HomePageProps {
  onNavigate: (view: "home" | "register" | "admin-login") => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  // Image 5: "Photo Changed Randomly" Carousel state
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      title: "ஒற்றைக்கம்பு & அலங்கார சுவடு",
      subtitle: "Single Stick Artistry & Lightning Reflexes",
      desc: "Master foundational footwork (சுவடு), decorative rotation (அலங்காரம்), and neck swings (கழுத்துவீச்சு) rooted in ancient Sangam literature.",
      tag: "அடிப்படை & இடைநிலை",
      badgeColor: "bg-amber-500/20 text-amber-300 border-amber-500/30",
      accent: "from-amber-600 via-amber-700 to-amber-950",
    },
    {
      title: "இரட்டைக் கம்பு & சுருள்வாள்",
      subtitle: "Double Stick Coordination & Sacred Flexible Sword",
      desc: "Simultaneous bilateral coordination with twin bamboo staves and the devastating multi-directional sweeps of Surul Vaal.",
      tag: "உயர்நிலை தற்காப்பு",
      badgeColor: "bg-red-500/20 text-red-300 border-red-500/30",
      accent: "from-red-600 via-red-800 to-slate-950",
    },
    {
      title: "மான்கொம்பு & வாள்வீச்சு",
      subtitle: "Deer Horn Defense & Traditional Royal Sword Combat",
      desc: "Close-quarter defense with natural antler weapons (Maankombu) and traditional Val Veechu sword patterns.",
      tag: "ஆயுதப் பயிற்சி",
      badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
      accent: "from-blue-600 via-indigo-900 to-slate-950",
    },
    {
      title: "பாரம்பரிய வில்வித்தை & மல்லர் கம்பம்",
      subtitle: "Traditional Archery & Mallakhamb Pole Gymnastics",
      desc: "Sharpen absolute mental concentration through traditional bowmanship (வில்வித்தை) and aerial core power on Mallakhamb.",
      tag: "மனக்குவிப்பு & உடற்பலம்",
      badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
      accent: "from-emerald-600 via-teal-900 to-slate-950",
    },
    {
      title: "கராத்தே & டேக்வாண்டோ தரவரிசை",
      subtitle: "Karate & Taekwondo Certified Belt Gradings",
      desc: "Internationally recognized 10-belt Karate and 11-belt Taekwondo curricula led by accredited Black Belt masters.",
      tag: "அங்கீகரிக்கப்பட்ட தரவரிசை",
      badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
      accent: "from-purple-600 via-slate-900 to-slate-950",
    },
  ];

  // Auto rotate photos every 5 seconds (Photo changed randomly / slideshow)
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="bg-slate-950 text-white min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-amber-900/30">
        <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:24px_24px]"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs sm:text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              <span>வீர சிலம்பம் அகாடமி • Authentic Traditional Martial Arts</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white uppercase leading-tight mb-6">
              MASTER THE WARRIOR ART OF <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-500 to-red-500">
                SILAMBAM & MARTIAL ARTS
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-8 max-w-2xl mx-auto">
              Century-old Tamil weapon heritage, martial discipline, agility, and warrior focus.
              Training for all age groups with authentic belt examinations and tournament representation.
            </p>

            {/* TWO PRIMARY BUTTONS */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => onNavigate("register")}
                className="w-full sm:w-auto px-8 py-4 text-base font-bold rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 shadow-xl hover:shadow-amber-500/25 transition-all flex items-center justify-center gap-2 group"
              >
                <span>மாணவர் சேர்க்கை / Register Online</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={() => onNavigate("admin-login")}
                className="w-full sm:w-auto px-8 py-4 text-base font-semibold rounded-xl border border-slate-700 bg-slate-900/90 hover:bg-slate-800 text-white transition-all flex items-center justify-center gap-2"
              >
                <span>நிர்வாகி உள்நுழைவு / Admin Login</span>
                <ChevronRight className="w-4 h-4 text-amber-400" />
              </button>
            </div>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>Boys, Girls, Youth & Adults</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>Certified Belt Curriculum</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-amber-400" />
                <span>State & National Tournaments</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PHOTO CHANGED RANDOMLY / SLIDESHOW GALLERY (Image 5, #2) */}
      <section className="py-14 bg-slate-900/80 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-amber-400 text-xs uppercase font-bold tracking-wider">
                <Flame className="w-4 h-4" />
                <span>பயிற்சி காட்சி அரங்கம் • Live Training Showcase</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                Visual Techniques & Combat Demonstrations
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1))
                }
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
                title="Previous Slide"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors"
                title="Next Slide"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Interactive Slide Box */}
          <div
            className={`rounded-3xl p-8 sm:p-12 bg-gradient-to-br ${slides[currentSlide].accent} border border-slate-700/60 shadow-2xl transition-all duration-500 relative overflow-hidden`}
          >
            <div className="max-w-2xl relative z-10">
              <span
                className={`inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4 border ${slides[currentSlide].badgeColor}`}
              >
                {slides[currentSlide].tag}
              </span>
              <h3 className="text-2xl sm:text-4xl font-black text-white mb-2">
                {slides[currentSlide].title}
              </h3>
              <p className="text-sm sm:text-base font-semibold text-amber-300 mb-4">
                {slides[currentSlide].subtitle}
              </p>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed mb-6">
                {slides[currentSlide].desc}
              </p>
              <button
                onClick={() => onNavigate("register")}
                className="px-6 py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs sm:text-sm hover:bg-amber-400 transition-colors shadow-lg"
              >
                Enroll in this Discipline
              </button>
            </div>

            {/* Slide Navigation Dots */}
            <div className="flex items-center gap-2 mt-8 z-10 relative">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    currentSlide === idx ? "w-8 bg-amber-400" : "w-2 bg-slate-600 hover:bg-slate-400"
                  }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. HISTORY & HERITAGE (Image 5, #1) */}
      <section className="py-20 bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-block text-amber-400 font-semibold tracking-wider text-xs uppercase mb-3">
                வரலாறு • Ancient Gurukulam Legacy
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">
                Rooted in 3,000 Years of Tamil Martial Valour
              </h2>
              <p className="text-slate-300 leading-relaxed mb-4 text-sm sm:text-base">
                Silambam is an ancient weapon-based martial art from Tamil Nadu, celebrated in Sangam literature
                (சிலப்பதிகாரம்) as early as the 2nd century BCE. The bamboo staff (Nedunkambu) is rotated at
                blistering speeds, forming defensive shields and agile counter-strikes.
              </p>
              <p className="text-slate-300 leading-relaxed mb-6 text-sm sm:text-base">
                At <strong>Veera Silambam Academy</strong>, our mission is to preserve this cultural heritage
                while molding modern youth with unbreakable mental focus, self-discipline, and physical fitness.
              </p>

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-2xl font-black text-amber-400">3,000+</div>
                  <div className="text-[11px] text-slate-400 font-medium mt-1">Years of History</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-2xl font-black text-emerald-400">10+</div>
                  <div className="text-[11px] text-slate-400 font-medium mt-1">Belt Stages</div>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                  <div className="text-2xl font-black text-red-400">100%</div>
                  <div className="text-[11px] text-slate-400 font-medium mt-1">Authentic Syllabus</div>
                </div>
              </div>
            </div>

            {/* Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <Shield className="w-7 h-7 text-amber-400 mb-3" />
                <h3 className="font-bold text-white mb-1">Self Defense & Agility</h3>
                <p className="text-xs text-slate-400">
                  Empty-hand defense (Adimurai), escape locks, and rapid perimeter stick defense.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <Award className="w-7 h-7 text-red-400 mb-3" />
                <h3 className="font-bold text-white mb-1">Belt Certifications</h3>
                <p className="text-xs text-slate-400">
                  Formal grading examinations from White Belt to Senior Black Belt instructor level.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <Target className="w-7 h-7 text-blue-400 mb-3" />
                <h3 className="font-bold text-white mb-1">Tournament Preparation</h3>
                <p className="text-xs text-slate-400">
                  High-speed sparring drills and choreography for District, State, and National meets.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800">
                <Dumbbell className="w-7 h-7 text-emerald-400 mb-3" />
                <h3 className="font-bold text-white mb-1">Total Body Fitness</h3>
                <p className="text-xs text-slate-400">
                  Build stamina, cardiovascular power, flexibility, and razor-sharp reflexes.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OFFERED DISCIPLINES / அளிக்கப்படும் பயிற்சிகள் (Image 4, #2 & Images 1-2) */}
      <section className="py-20 bg-slate-900/50 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              பாடத்திட்டங்கள் • Disciplines Offered
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
              அளிக்கப்படும் பயிற்சிகள்
            </h2>
            <p className="text-slate-400 text-sm">
              Comprehensive traditional and modern martial arts courses taught by experienced master trainers.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                name: "சிலம்பம் (Silambam)",
                desc: "அடிப்படை சுவடு, ஒற்றைக்கம்பு, இரட்டைக்கம்பு, சுருள்வாள், மான்கொம்பு மற்றும் வாள்வீச்சு.",
                tag: "White to Black Belt",
                color: "border-amber-500/40 text-amber-400",
              },
              {
                name: "கராத்தே (Karate)",
                desc: "10-stage belt grading: White, Yellow, Orange, Green, Blue, Purple, Brown, Black 1-10.",
                tag: "10 Belts Grading",
                color: "border-red-500/40 text-red-400",
              },
              {
                name: "டேக்வாண்டோ (Taekwondo)",
                desc: "Olympic style kicking, forms (Poomsae), sparring, and 11-stage belt progression.",
                tag: "11 Belts Grading",
                color: "border-blue-500/40 text-blue-400",
              },
              {
                name: "வில்வித்தை (Archery)",
                desc: "Traditional Tamil bow shooting techniques, precision target focus, and mental calm.",
                tag: "Focus & Aim",
                color: "border-emerald-500/40 text-emerald-400",
              },
              {
                name: "மல்யுத்தம் (Wrestling)",
                desc: "Traditional Indian mud and mat wrestling, grappling, ground holds, and shoulder locks.",
                tag: "Core Strength",
                color: "border-orange-500/40 text-orange-400",
              },
              {
                name: "பெண்கள் தற்காப்பு (Self Defense)",
                desc: "Specialized defensive tactics, street awareness, empty-hand blocks, and rapid strikes for women.",
                tag: "Empowerment",
                color: "border-pink-500/40 text-pink-400",
              },
              {
                name: "யோகா & ஆசனம் (Yoga)",
                desc: "Pranayama breath control, flexibility, warrior asanas, and joint mobility conditioning.",
                tag: "Mind & Body",
                color: "border-teal-500/40 text-teal-400",
              },
              {
                name: "மல்லர் கம்பம் (Mallakhamb)",
                desc: "Traditional vertical wooden pole gymnastic feats building extraordinary upper body strength.",
                tag: "Balance & Agility",
                color: "border-yellow-500/40 text-yellow-400",
              },
            ].map((course, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-all flex flex-col justify-between"
              >
                <div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border mb-3 ${course.color}`}
                  >
                    {course.tag}
                  </span>
                  <h3 className="text-lg font-bold text-white mb-2">{course.name}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-4">{course.desc}</p>
                </div>
                <button
                  onClick={() => onNavigate("register")}
                  className="text-xs font-semibold text-amber-400 hover:text-white flex items-center gap-1 transition-colors"
                >
                  <span>சேர்க்கை பெற / Register</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CLASS LOCATIONS & CENTERS / வகுப்பு நடைபெறும் இடம் (Image 4, #1) */}
      <section className="py-20 bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              பயிற்சி மையங்கள் • Training Centers
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
              வகுப்பு நடைபெறும் இடம்
            </h2>
            <p className="text-slate-400 text-sm">
              Multiple convenient locations with dedicated open-ground and indoor training facilities.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-8 rounded-3xl bg-slate-900 border-2 border-amber-500/40 relative flex flex-col justify-between shadow-xl">
              <div className="absolute -top-3 left-6 px-3 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold uppercase">
                Main Gurukulam
              </div>
              <div>
                <MapPin className="w-8 h-8 text-amber-400 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Tirunelveli Central Gurukulam</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  12/4 East Car Street, Tirunelveli, Tamil Nadu 627006.
                  Spacious open ground for weapons mastery, staff rotations, and tournament preparations.
                </p>
                <div className="space-y-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-500" />
                    <span>Mon - Sat: 06:00 AM - 08:30 AM & 05:30 PM - 07:30 PM</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-amber-500" />
                    <span>+91 98765 43210</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <MapPin className="w-8 h-8 text-blue-400 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">Palayamkottai Sports Center</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  Near VOC Ground, Palayamkottai, Tirunelveli 627002.
                  Equipped with mats, safety gear, archery target range, and strength conditioning zone.
                </p>
                <div className="space-y-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <span>Mon, Wed, Fri: 05:30 PM - 07:00 PM</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-blue-400" />
                    <span>+91 97890 12345</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
              <div>
                <MapPin className="w-8 h-8 text-emerald-400 mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">High Ground Weekend Campus</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  High Ground Road, Tirunelveli 627011.
                  Intensive weekend batches, Mallakhamb setup, and special summer warrior camps.
                </p>
                <div className="space-y-2 text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-emerald-400" />
                    <span>Sat & Sun: 07:00 AM - 09:30 AM</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span>+91 99400 12345</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEES DETAILS / கட்டண விவரங்கள் (Image 4, #3) */}
      <section className="py-20 bg-slate-900/60 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              வெளிப்படையான கட்டண முறை • Fee Structure
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
              கட்டண விவரங்கள் (Fees Details)
            </h2>
            <p className="text-slate-400 text-sm">
              Transparent, affordable fee structure with customized rates for concessions, siblings, and advanced training.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400">மாதக் கட்டணம்</span>
                <h3 className="text-lg font-bold text-white mt-1 mb-3">Monthly Tuition Fee</h3>
                <div className="text-3xl font-black text-amber-400 mb-2">₹1,000 - ₹1,500</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Regular batch sessions (3 days/week). Flexible customized fee per student supported.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800 text-[11px] text-emerald-400 font-semibold">
                Due on 5th of every month
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400">சேர்க்கை கட்டணம்</span>
                <h3 className="text-lg font-bold text-white mt-1 mb-3">Admission Fee</h3>
                <div className="text-3xl font-black text-emerald-400 mb-2">₹500</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  One-time lifetime academy registration, permanent Student ID (SIL-2026-XXXX), and handbook.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800 text-[11px] text-slate-300">
                One-time upon joining
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400">ஆயுத & சீருடை</span>
                <h3 className="text-lg font-bold text-white mt-1 mb-3">Uniform & Bamboo Staff</h3>
                <div className="text-3xl font-black text-blue-400 mb-2">₹800</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Official academy training uniform (T-Shirt/Dhoti) plus season-cured natural bamboo staff (Nedunkambu).
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800 text-[11px] text-slate-300">
                Official Equipment Kit
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 text-center flex flex-col justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400">தரவரிசை தேர்வு</span>
                <h3 className="text-lg font-bold text-white mt-1 mb-3">Belt Exam & Certificate</h3>
                <div className="text-3xl font-black text-purple-400 mb-2">₹600</div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Quarterly belt examination grading, physical belt awarding ceremony, and verified certificate.
                </p>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-800 text-[11px] text-slate-300">
                Every 3 - 6 Months
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. SPECIAL CAMPS / சிறப்பு பயிற்சி முகாம்கள் (Image 5 bottom: Name, Event, Days, Fees, Location) */}
      <section className="py-20 bg-slate-950 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              சிறப்பு முகாம்கள் • Intensive Training Camps
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-2 mb-3">
              Upcoming Martial Camps & Events
            </h2>
            <p className="text-slate-400 text-sm">
              Immersive Gurukulam residential and weekend training camps for rapid mastery.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Camp Card 1 */}
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-all flex flex-col justify-between">
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Residential Camp
                </span>
                <h3 className="text-2xl font-black text-white mt-4 mb-2">
                  Summer Warrior Gurukulam Camp
                </h3>
                <div className="space-y-2.5 my-4 text-xs sm:text-sm text-slate-300">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Event / நிகழ்வு:</span>
                    <span className="font-semibold text-white">Full Stick & Weapon Intensive</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Days / காலம்:</span>
                    <span className="font-semibold text-amber-400">15 Full Days</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Location / இடம்:</span>
                    <span className="font-semibold text-white">Tirunelveli Main Gurukulam Campus</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Food & Stay:</span>
                    <span className="font-semibold text-emerald-400">Included (உணவு & தங்குமிடம் உண்டு)</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-400">Camp Fee / கட்டணம்:</span>
                    <span className="text-lg font-black text-amber-400">₹3,500</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onNavigate("register")}
                className="w-full mt-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs uppercase tracking-wider transition-colors"
              >
                Book Camp Slot
              </button>
            </div>

            {/* Camp Card 2 */}
            <div className="p-8 rounded-3xl bg-slate-900 border border-slate-800 hover:border-blue-500/50 transition-all flex flex-col justify-between">
              <div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  Weekend Intensive
                </span>
                <h3 className="text-2xl font-black text-white mt-4 mb-2">
                  Maankombu & Surul Vaal Special Camp
                </h3>
                <div className="space-y-2.5 my-4 text-xs sm:text-sm text-slate-300">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Event / நிகழ்வு:</span>
                    <span className="font-semibold text-white">Advanced Sacred Weapons Camp</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Days / காலம்:</span>
                    <span className="font-semibold text-blue-400">4 Consecutive Weekends</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Location / இடம்:</span>
                    <span className="font-semibold text-white">High Ground Sports Arena</span>
                  </div>
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-400">Prerequisite:</span>
                    <span className="font-semibold text-white">Yellow Belt & Above</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-400">Camp Fee / கட்டணம்:</span>
                    <span className="text-lg font-black text-amber-400">₹2,000</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => onNavigate("register")}
                className="w-full mt-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider transition-colors"
              >
                Book Camp Slot
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CAREER RECRUITMENT / பணியாளர் வேலைவாய்ப்பு (Image 3: Career Recruitment) */}
      <section className="py-20 bg-slate-900/60 border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-slate-900 border border-slate-800 p-8 sm:p-12">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-8 border-b border-slate-800 pb-6">
              <div>
                <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                  <Briefcase className="w-4 h-4" />
                  <span>பணியாளர் சேர்க்கை • Career Recruitment</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
                  Join the Veera Silambam Academy Staff Team
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  We are hiring dedicated personnel. Food and accommodation provided on campus (உணவு & தங்குமிடம் வசதி உண்டு).
                </p>
              </div>
              <div className="text-xs bg-amber-500/10 border border-amber-500/20 text-amber-300 p-3 rounded-xl">
                <span>Direct Contact: </span>
                <span className="font-bold">+91 98765 43210</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              {[
                "1. OA (Office Assistant)",
                "2. Accountant",
                "3. Trainer (Martial Arts)",
                "4. Helper",
                "5. Cleaner",
                "6. Driver",
                "7. இரவுக்காவலர் (Night Watchman)",
                "8. Food & Accommodation Included",
              ].map((role, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-semibold text-slate-200 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{role}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. BELT PROGRESSION (Images 1 & 2) */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">
              Official Belt Progression
            </h2>
            <p className="text-slate-400 text-sm">
              Recognized grading from foundation steps to Master Instructor rank.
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

      {/* 10. CALL TO ACTION */}
      <section className="py-16 bg-slate-950 border-t border-slate-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-amber-600/20 via-slate-900 to-slate-900 border border-amber-500/30 p-8 sm:p-12 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Join the Veera Silambam Academy Family
            </h2>
            <p className="text-slate-300 text-base max-w-2xl mx-auto mb-8">
              Admissions are open for boys, girls, youth, and adults. Register online now and get your official Student ID instantly.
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
