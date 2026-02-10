import React, { useState, useEffect, useRef } from 'react';
import { 
  Home, Calendar, BookOpen, User, Lock, ChevronRight, Star, Heart, 
  Phone, MapPin, Video, Timer, Baby, Droplets, Play, Pause, 
  CheckCircle2, LogOut, ExternalLink, Image as ImageIcon, History,
  Sparkles, ShieldCheck, Zap, ArrowRight, Mail, Key, X, Check, Camera, Palette,
  Sun, Moon, Cloud, Flower2, MoonStar, Milk, Eye, EyeOff
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, signOut, updateProfile 
} from 'firebase/auth';
import { 
  getFirestore, doc, setDoc, getDoc, onSnapshot, collection, addDoc, updateDoc 
} from 'firebase/firestore';

// ==========================================
// 🎨 CONTENT MANAGER
// ==========================================
const APP_CONTENT = {
  brand: {
    name: "My Journey",
    consultant: "Dee Miller",
    logo: "https://lactationlotus.com/wp-content/uploads/2025/08/lotus-lactation-icon.png", 
  },
  settings: {
    accessCode: "LOTUS-VIP", 
    // Ensure _embed is present to get images
    wpApiUrl: "https://lactationlotus.com/wp-json/wp/v2/posts?_embed&per_page=10", 
  },
  links: {
    upgradePage: "https://lactationlotus.com/product/premium-membership", 
    booking: "https://intakeq.com/booking/YOUR_ID",
    insurance: "https://mytln.care/register?practiceId=0018V00002Nr2PX",
    website: "https://lactationlotus.com"
  },
  images: {
    slideshow: [
      "https://images.pexels.com/photos/2171292/pexels-photo-2171292.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/2676166/pexels-photo-2676166.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/12487847/pexels-photo-12487847.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/28662788/pexels-photo-28662788.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/8856697/pexels-photo-8856697.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    trackerBg: "https://images.pexels.com/photos/12487847/pexels-photo-12487847.jpeg?auto=compress&cs=tinysrgb&w=800",
    library: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80",
    servicesHeader: "https://images.unsplash.com/photo-1555252333-9f8e92e65df4?auto=format&fit=crop&w=800&q=80", 
    resourcesHeader: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=800&q=80",
  },
  // Fallback posts if API connection fails
  wpPosts: [
    {
      id: 1,
      title: "5 Tips for a Better Latch",
      excerpt: "Struggling with latch? Here are the top techniques to try at home.",
      image: "https://images.unsplash.com/photo-1555252333-9f8e92e65df4?auto=format&fit=crop&w=400&q=80",
      link: "https://lactationlotus.com/blog",
      locked: false
    },
    {
      id: 2,
      title: "Is My Baby Getting Enough?",
      excerpt: "Diaper counts and weight gain: What to look for in the first week.",
      image: "https://images.unsplash.com/photo-1522771753035-4a5035626b4d?auto=format&fit=crop&w=400&q=80",
      link: "https://lactationlotus.com/blog",
      locked: false
    },
    {
      id: 3,
      title: "Pumping 101",
      excerpt: "How to size your flanges and maximize your output.",
      image: "https://images.unsplash.com/photo-1629814498708-31637c358397?auto=format&fit=crop&w=400&q=80",
      link: "https://lactationlotus.com/blog",
      locked: true // Example of locked content
    }
  ],
  services: [
    {
      id: "prenatal-home",
      title: "In-Home Prenatal Consultant",
      price: "Book Now",
      desc: "Prepare for your journey in the comfort of your home.",
      img: "https://images.unsplash.com/photo-1589156229687-496a31ad1d1f?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/prenatal-lactation-home-visit/"
    },
    {
      id: "prenatal-virtual",
      title: "Virtual Prenatal Consultation",
      price: "Book Now",
      desc: "Expert guidance to get ready for baby, online.",
      img: "https://images.unsplash.com/photo-1544452589-9f447788fa53?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/prenatal-lactation-virtual/"
    },
    {
      id: "postpartum-home-new",
      title: "In-Home Initial Postpartum (New Family)",
      price: "Book Now",
      desc: "Comprehensive support for new parents.",
      img: "https://images.unsplash.com/photo-1628253747716-0c4f5c90fdda?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/initial-postpartum-lactation-new-family-in-home/"
    },
    {
      id: "postpartum-home-return",
      title: "In-Home Postpartum (Returning Family)",
      price: "Book Now",
      desc: "Support for your growing family.",
      img: "https://images.unsplash.com/photo-1555252333-9f8e92e65df4?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/initial-postpartum-lactation-returning-in-home/"
    },
    {
      id: "postpartum-virtual-new",
      title: "Virtual Initial Postpartum (New Family)",
      price: "Book Now",
      desc: "Expert care via secure video chat.",
      img: "https://images.unsplash.com/photo-1590611936760-eeb9f5978ca6?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/initial-postpartum-lactation-new-family-virtual/"
    },
    {
      id: "postpartum-virtual-return",
      title: "Virtual Initial Postpartum (Returning)",
      price: "Book Now",
      desc: "Refresh your knowledge and troubleshoot.",
      img: "https://images.unsplash.com/photo-1629814498708-31637c358397?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/initial-postpartum-lactation-returning-virtual/"
    },
    {
      id: "followup-virtual",
      title: "Virtual Follow-Up Visit",
      price: "Book Now",
      desc: "Check-in on your progress.",
      img: "https://images.unsplash.com/photo-1615461329267-023c94f31626?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/virtual-follow-up-consultation/"
    },
    {
      id: "followup-home",
      title: "In-Home Follow-Up Consult",
      price: "Book Now",
      desc: "Adjusting the plan in person.",
      img: "https://images.unsplash.com/photo-1522771753035-4a5035626b4d?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/in-home-follow-up-consultation/"
    },
    {
      id: "class-birth-prep",
      title: "Class: Birth & Breastfeeding Basics",
      price: "Register",
      desc: "Virtual Private Class. Prepare for the big day.",
      img: "https://images.unsplash.com/photo-1604917540294-142273673c6a?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/preparing-for-birthing-breastfeeding-class/"
    },
    {
      id: "class-prenatal",
      title: "Class: Virtual Prenatal Breastfeeding",
      price: "Register",
      desc: "Learn the fundamentals before baby arrives.",
      img: "https://images.unsplash.com/photo-1589156229687-496a31ad1d1f?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/virtual-prenatal-breastfeeding-class/"
    },
    {
      id: "class-newborn",
      title: "Class: Newborn & Postpartum Care",
      price: "Register",
      desc: "What to expect in the 4th trimester.",
      img: "https://images.unsplash.com/photo-1628253747716-0c4f5c90fdda?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/newborn-and-postpartum-care-breastfeeding-class/"
    },
    {
      id: "class-work",
      title: "Class: Back-To-Work Planning",
      price: "Register",
      desc: "Pumping, storing, and maintaining supply.",
      img: "https://images.unsplash.com/photo-1629814498708-31637c358397?auto=format&fit=crop&w=800&q=80",
      link: "https://lactationlotus.com/back-to-work-breastfeeding-class-2/"
    }
  ]
};

// ==========================================
// 🌈 THEMES
// ==========================================
const THEMES = {
  default: "bg-[#FDFCFE]",
  purple: "bg-purple-50",
  pink: "bg-pink-50",
  teal: "bg-teal-50",
  sunset: "bg-gradient-to-br from-orange-50 to-pink-50",
};

// ==========================================
// ⚙️ FIREBASE SETUP
// ==========================================
const firebaseConfig = {
  apiKey: "AIzaSyBtazeHCh20SK3fonwEU1J8DfM7JX1bi8w",
  authDomain: "breastfeeding-journey.firebaseapp.com",
  projectId: "breastfeeding-journey",
  storageBucket: "breastfeeding-journey.firebasestorage.app",
  messagingSenderId: "733575858986",
  appId: "1:733575858986:web:813578e79f620a4788ac53"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// ==========================================
// 🔐 CLOUD AUTH SYSTEM
// ==========================================
const useAuth = () => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        setUser(currentUser);
        if (currentUser) {
          const userRef = doc(db, 'artifacts', appId, 'users', currentUser.uid, 'profile', 'main');
          
          try {
            const snap = await getDoc(userRef);
            if (snap.exists()) {
              setUserData(snap.data());
            } else {
              const defaultData = { tier: 'free', bgTheme: 'default', name: currentUser.displayName || 'Mama' };
              await setDoc(userRef, defaultData);
              setUserData(defaultData);
            }
          } catch (dbErr) {
            console.warn("Using default profile due to DB access:", dbErr);
            // Fallback so the app doesn't hang on white screen
            setUserData({ tier: 'free', bgTheme: 'default', name: currentUser.displayName || 'Mama' });
          }
        } else {
          setUserData(null);
        }
      } catch (err) {
        console.error("Auth State Error:", err);
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Separate effect for real-time profile updates (prevents blocking)
  useEffect(() => {
    if (!user) return;
    const userRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    const unsubscribe = onSnapshot(userRef, (doc) => {
      if (doc.exists()) setUserData(doc.data());
    }, (err) => console.log("Profile sync error (non-fatal):", err));
    
    return () => unsubscribe();
  }, [user]);

  const login = async (email, password) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    const userRef = doc(db, 'artifacts', appId, 'users', cred.user.uid, 'profile', 'main');
    await setDoc(userRef, { tier: 'free', bgTheme: 'default', name: name });
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateUser = async (updates) => {
    if (!user) return;
    const userRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    await updateDoc(userRef, updates);
  };

  const redeemCode = async (code) => {
    if (code.trim().toUpperCase() === APP_CONTENT.settings.accessCode.toUpperCase()) {
      await updateUser({ tier: 'premium' });
      return true;
    } else {
      throw new Error("Invalid Access Code");
    }
  };

  return { user, userData, loading, login, signup, logout, redeemCode, updateUser };
};

const useTrackerData = (userId) => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (!userId) {
      setLogs([]);
      return;
    }
    const q = collection(db, 'artifacts', appId, 'users', userId, 'logs');
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setLogs(data);
    }, (err) => console.log("Tracker sync error:", err));
    return () => unsubscribe();
  }, [userId]);

  const addLog = async (logData) => {
    if (!userId) return;
    await addDoc(collection(db, 'artifacts', appId, 'users', userId, 'logs'), {
      timestamp: new Date().toISOString(),
      ...logData
    });
  };

  return { logs, addLog };
};

// --- COMPONENTS ---

const SafeImage = ({ src, className }) => {
  const [error, setError] = useState(false);
  if (!src || error) {
    return (
      <div className={`${className} bg-purple-50 flex items-center justify-center`}>
        <ImageIcon className="text-purple-200" />
      </div>
    );
  }
  return <img src={src} className={className} onError={() => setError(true)} alt="" />;
};

const SlideshowHeader = ({ images, children }) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images]);

  return (
    <div className="relative h-[340px] bg-slate-100 rounded-b-[40px] overflow-hidden shadow-xl shadow-purple-200/50 transition-all duration-1000">
      {images.map((img, i) => (
        <div key={i} className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${i === index ? 'opacity-100' : 'opacity-0'}`}>
          <SafeImage src={img} className="w-full h-full object-cover" />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-purple-900/60 via-purple-500/20 to-transparent mix-blend-multiply"></div>
      <div className="absolute inset-0 z-10">{children}</div>
    </div>
  );
};

const SectionHero = ({ image, title, subtitle }) => (
  <div className="relative h-[170px] bg-slate-100 rounded-b-[30px] overflow-hidden shadow-md">
    <SafeImage src={image} className="w-full h-full object-cover opacity-90" />
    <div className="absolute inset-0 bg-gradient-to-t from-purple-900/80 via-transparent to-transparent"></div>
    <div className="absolute bottom-0 left-0 w-full p-6 text-white">
      <h2 className="text-2xl font-heading font-bold mb-1 drop-shadow-md">{title}</h2>
      <p className="text-white/90 text-xs font-medium">{subtitle}</p>
    </div>
  </div>
);

const NavBar = ({ activeTab, setTab }) => {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'track', icon: Timer, label: 'Track' },
    { id: 'book', icon: Calendar, label: 'Book' },
    { id: 'learn', icon: BookOpen, label: 'Learn' },
    { id: 'profile', icon: User, label: 'Me' },
  ];
  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-purple-50 pb-safe shadow-[0_-5px_20px_rgba(219,39,119,0.1)]">
      <div className="flex justify-between items-center px-6 py-3">
        {tabs.map(t => (
          <button 
            key={t.id} 
            onClick={() => setTab(t.id)}
            className={`flex flex-col items-center gap-1 transition-all duration-300 ${activeTab === t.id ? 'text-teal-600 -translate-y-1' : 'text-slate-400 hover:text-teal-400'}`}
          >
            <t.icon size={24} strokeWidth={activeTab === t.id ? 2.5 : 2} className={activeTab === t.id ? "drop-shadow-sm" : ""} />
            <span className={`text-[10px] font-bold uppercase tracking-wider ${activeTab === t.id ? 'opacity-100 text-teal-600' : 'opacity-0 h-0 overflow-hidden'}`}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// --- MODALS ---

const UpgradeModal = ({ isOpen, onClose, onRedeem, userEmail }) => {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleRedeem = async () => {
    setLoading(true);
    setError('');
    try {
      await onRedeem(code);
      setSuccess(true);
      setTimeout(() => {
        onClose();
        setSuccess(false);
        setCode('');
      }, 1500);
    } catch (err) {
      setError("Incorrect code. Please check your email.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
          <X size={24} />
        </button>

        {success ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
              <Check size={32} />
            </div>
            <h3 className="text-xl font-heading font-bold text-slate-800">Unlocked!</h3>
            <p className="text-slate-500">Welcome to Premium.</p>
          </div>
        ) : (
          <>
            <div className="text-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                <Star className="text-purple-500 fill-purple-500" size={32} />
              </div>
              <h3 className="text-xl font-heading font-bold text-slate-800 mb-2">Unlock Premium</h3>
              <p className="text-slate-500 text-sm">Use your email: <span className="font-bold text-purple-600">{userEmail}</span></p>
            </div>

            <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 mb-6 text-center">
               <p className="text-[10px] text-amber-700 font-bold uppercase tracking-wide">⚠️ Important</p>
               <p className="text-xs text-amber-800 leading-tight mt-1">Please use the same email address ({userEmail}) during checkout to ensure instant access.</p>
            </div>

            <div className="space-y-4">
              <button 
                onClick={() => window.open(APP_CONTENT.links.upgradePage, '_blank')}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 rounded-xl shadow-xl shadow-purple-200 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
              >
                Purchase Access <ExternalLink size={16} />
              </button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-slate-400">Or enter code</span>
                </div>
              </div>

              <div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="Enter Access Code" 
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-purple-400 text-slate-800 font-medium uppercase tracking-widest text-sm"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                  <button 
                    onClick={handleRedeem}
                    disabled={!code || loading}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 rounded-xl font-bold disabled:opacity-50"
                  >
                    {loading ? "..." : "Go"}
                  </button>
                </div>
                {error && <p className="text-rose-500 text-xs mt-2 text-center">{error}</p>}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// --- AUTH SCREEN ---
const AuthScreen = ({ onLogin, onSignup }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setIsLoading(true);
    try {
      if (isLogin) {
        await onLogin(email, password);
      } else {
        if (!name) throw new Error("Name is required");
        await onSignup(name, email, password);
      }
    } catch (err) {
      let msg = err.message;
      if (msg.includes("auth/email-already-in-use")) msg = "Email already registered";
      if (msg.includes("auth/invalid-email")) msg = "Invalid email address";
      if (msg.includes("auth/weak-password")) msg = "Password should be at least 6 characters";
      if (msg.includes("auth/wrong-password") || msg.includes("auth/user-not-found") || msg.includes("auth/invalid-credential")) msg = "Invalid email or password";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
      <div className="absolute top-10 left-10 text-purple-200 animate-pulse"><Sparkles size={40} /></div>

      <div className="relative z-10 w-full max-w-sm">
        <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mb-6 shadow-xl shadow-purple-100 mx-auto">
          <img src={APP_CONTENT.brand.logo} alt="Logo" className="w-16 h-16 object-contain" />
        </div>
        
        <h1 className="text-3xl font-heading font-bold text-slate-800 mb-2">
          {isLogin ? "Welcome Back" : "Start Your Journey"}
        </h1>
        <p className="text-slate-500 mb-8 font-medium">
          {isLogin ? "Sign in to access your dashboard" : "Create an account to track your progress"}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="bg-white/80 rounded-xl px-4 py-3 flex items-center gap-3 shadow-md border border-purple-50 focus-within:border-teal-300 transition-colors">
              <User size={20} className="text-purple-300" />
              <input type="text" placeholder="First Name" className="bg-transparent w-full outline-none text-slate-700" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          )}
          <div className="bg-white/80 rounded-xl px-4 py-3 flex items-center gap-3 shadow-md border border-purple-50 focus-within:border-teal-300 transition-colors">
            <Mail size={20} className="text-purple-300" />
            <input type="email" placeholder="Email Address" className="bg-transparent w-full outline-none text-slate-700" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="bg-white/80 rounded-xl px-4 py-3 flex items-center gap-3 shadow-md border border-purple-50 focus-within:border-teal-300 transition-colors relative">
            <Key size={20} className="text-purple-300" />
            <input 
              type={showPassword ? "text" : "password"} 
              placeholder="Password" 
              className="bg-transparent w-full outline-none text-slate-700 pr-8" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)} 
              className="absolute right-4 text-purple-300 hover:text-purple-500"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          
          {!isLogin && (
            <div className="bg-white/80 rounded-xl px-4 py-3 flex items-center gap-3 shadow-md border border-purple-50 focus-within:border-teal-300 transition-colors">
              <Key size={20} className="text-purple-300" />
              <input 
                type={showPassword ? "text" : "password"} 
                placeholder="Confirm Password" 
                className="bg-transparent w-full outline-none text-slate-700" 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
              />
            </div>
          )}

          {error && <p className="text-rose-500 text-sm font-medium bg-rose-50 p-2 rounded-lg">{error}</p>}
          <button type="submit" disabled={isLoading} className="w-full bg-[#99f6e4] text-teal-900 font-bold py-4 rounded-xl shadow-xl shadow-teal-100 hover:bg-teal-300 hover:scale-[1.02] transition-transform">
            {isLoading ? "Please wait..." : (isLogin ? "Sign In" : "Create Account")}
          </button>
        </form>
        <p className="mt-6 text-slate-500 text-sm">
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button onClick={() => setIsLogin(!isLogin)} className="text-teal-600 font-bold hover:underline">{isLogin ? "Sign Up" : "Log In"}</button>
        </p>
      </div>
    </div>
  );
};

// --- MAIN SCREENS ---

const TrackerScreen = ({ user }) => {
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [side, setSide] = useState('left');
  const [sleepTimer, setSleepTimer] = useState(0);
  const [isSleepActive, setIsSleepActive] = useState(false);
  const intervalRef = useRef(null);
  const sleepRef = useRef(null);
  const { logs, addLog } = useTrackerData(user?.uid);

  useEffect(() => () => clearInterval(intervalRef.current), []);
  useEffect(() => () => clearInterval(sleepRef.current), []);

  const toggleTimer = () => {
    if (isActive) {
      clearInterval(intervalRef.current);
      setIsActive(false);
      addLog({ type: 'feed', side, duration: timer });
      setTimer(0);
    } else {
      setIsActive(true);
      intervalRef.current = setInterval(() => setTimer(t => t + 1), 1000);
    }
  };

  const toggleSleep = () => {
    if (isSleepActive) {
      clearInterval(sleepRef.current);
      setIsSleepActive(false);
      addLog({ type: 'sleep', duration: sleepTimer });
      setSleepTimer(0);
    } else {
      setIsSleepActive(true);
      sleepRef.current = setInterval(() => setSleepTimer(t => t + 1), 1000);
    }
  };

  const formatTime = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="pb-32 animate-in fade-in duration-500 min-h-screen relative">
      <div className="fixed inset-0 z-0">
        <SafeImage src={APP_CONTENT.images.trackerBg} className="w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-b from-white via-white/80 to-pink-50/90"></div>
      </div>

      <div className="relative z-10">
        <div className="px-6 pt-12 pb-6">
          <h2 className="text-3xl font-heading font-bold text-slate-800">Tracker</h2>
          <p className="text-slate-600 text-sm mt-1">Feeding, sleep & diapers</p>
        </div>

        <div className="px-6 space-y-6">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl p-6 text-center shadow-xl border border-white/50 relative overflow-hidden">
            <div className="flex items-center justify-center gap-2 mb-4 text-purple-600 font-bold uppercase tracking-wider text-xs">
              <Timer size={14} /> Breastfeeding
            </div>
            <div className="font-mono text-5xl font-light text-slate-800 mb-6 tracking-tighter drop-shadow-sm">{formatTime(timer)}</div>
            <div className="flex justify-center gap-6 mb-6">
              {['left', 'right'].map((s) => (
                <button key={s} onClick={() => setSide(s)} className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-lg uppercase transition-all duration-300 shadow-md ${side === s ? 'bg-gradient-to-br from-purple-400 to-pink-400 text-white shadow-lg shadow-purple-200 scale-110' : 'bg-white text-slate-400 border border-slate-200'}`}>{s[0]}</button>
              ))}
            </div>
            <button onClick={toggleTimer} className={`w-full py-4 rounded-xl font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-lg ${isActive ? 'bg-rose-100 text-rose-600 border border-rose-200' : 'bg-gradient-to-r from-purple-300 to-pink-300 text-white hover:opacity-90'}`}>
              {isActive ? <><Pause size={18} /> Finish Feed</> : <><Play size={18} /> Start Timer</>}
            </button>
          </div>

          <div className="bg-indigo-50/80 backdrop-blur-xl rounded-3xl p-6 text-center shadow-lg border border-indigo-100 relative overflow-hidden">
             <div className="flex items-center justify-center gap-2 mb-4 text-indigo-600 font-bold uppercase tracking-wider text-xs">
              <MoonStar size={14} /> Sleep
            </div>
            <div className="font-mono text-4xl font-light text-indigo-900 mb-4 tracking-tighter">{formatTime(sleepTimer)}</div>
            <button onClick={toggleSleep} className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all shadow-md ${isSleepActive ? 'bg-indigo-200 text-indigo-700' : 'bg-white text-indigo-600'}`}>
              {isSleepActive ? 'Wake Up' : 'Start Sleep'}
            </button>
          </div>

          <div className="bg-teal-50/80 backdrop-blur-xl rounded-3xl p-6 flex justify-between items-center shadow-lg border border-teal-100">
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-teal-500 shadow-sm"><Milk size={20} /></div>
               <span className="font-bold text-teal-800 text-sm">Log Pump Session</span>
             </div>
             <button onClick={() => addLog({ type: 'pump', amount: '3oz' })} className="bg-teal-200 text-teal-800 px-4 py-2 rounded-lg text-xs font-bold uppercase shadow-sm hover:bg-teal-300">+ Log</button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => addLog({ type: 'diaper', subtype: 'wet' })} className="bg-white/90 backdrop-blur p-6 rounded-3xl flex flex-col items-center gap-3 hover:bg-blue-50 transition-colors shadow-lg shadow-blue-100/50 group">
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center group-hover:scale-110 transition-transform"><Droplets size={24} /></div>
              <span className="font-bold text-slate-600 text-sm">Wet Diaper</span>
            </button>
            <button onClick={() => addLog({ type: 'diaper', subtype: 'dirty' })} className="bg-white/90 backdrop-blur p-6 rounded-3xl flex flex-col items-center gap-3 hover:bg-amber-50 transition-colors shadow-lg shadow-orange-100/50 group">
               <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform"><Baby size={24} /></div>
              <span className="font-bold text-slate-600 text-sm">Dirty Diaper</span>
            </button>
          </div>

          <div className="mt-8">
            <h3 className="font-heading font-bold text-lg text-slate-800 mb-4 px-2">History</h3>
            <div className="space-y-2">
              {logs.length === 0 && <p className="text-slate-400 text-sm text-center italic py-4">No logs yet. Start tracking!</p>}
              {logs.slice(0, 5).map(log => (
                <div key={log.id} className="flex justify-between items-center bg-white/60 backdrop-blur p-4 rounded-2xl border border-white/50 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      log.type === 'feed' ? 'bg-pink-100 text-pink-500' : 
                      log.type === 'sleep' ? 'bg-indigo-100 text-indigo-500' :
                      log.type === 'pump' ? 'bg-teal-100 text-teal-500' :
                      'bg-amber-100 text-amber-500'
                    }`}>
                      {log.type === 'feed' ? <Timer size={14} /> : 
                       log.type === 'sleep' ? <MoonStar size={14} /> :
                       log.type === 'pump' ? <Milk size={14} /> :
                       <Baby size={14} />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 capitalize text-sm">
                        {log.type === 'feed' ? `${log.side} side feed` : 
                         log.type === 'sleep' ? 'Sleep Session' :
                         log.type === 'pump' ? 'Pump Session' :
                         `${log.subtype} diaper`}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                  </div>
                  {log.duration && <span className="font-mono text-sm text-slate-500 font-bold">{formatTime(log.duration)}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const HomeScreen = ({ user, setTab }) => (
  <div className="pb-32 animate-in fade-in duration-700">
    <SlideshowHeader images={APP_CONTENT.images.slideshow}>
      <div className="absolute top-0 left-0 w-full p-6 pt-12 flex justify-between items-start">
        <div className="bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-sm">
           <img src={APP_CONTENT.brand.logo} className="w-8 h-8 object-contain" alt="logo" />
        </div>
      </div>
      <div className="absolute bottom-0 left-0 w-full p-8 text-white">
        <h1 className="text-3xl font-heading font-bold mb-2 leading-tight drop-shadow-md">Welcome Back, {user.displayName?.split(' ')[0] || 'Mama'}</h1>
        <p className="text-white/90 text-sm font-medium max-w-[280px] leading-relaxed mb-6">Your wellness journey continues here.</p>
        <div className="flex gap-3">
          <button onClick={() => setTab('track')} className="bg-white text-purple-600 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-transform flex items-center gap-2"><Timer size={14}/> Track</button>
          <button onClick={() => window.open(APP_CONTENT.links.booking, '_blank')} className="bg-purple-600/30 backdrop-blur border border-white/40 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-600/50 transition-colors flex items-center gap-2"><Calendar size={14}/> Book</button>
        </div>
      </div>
    </SlideshowHeader>

    <div className="px-6 mt-8">
      <div className="flex justify-between items-end mb-6">
        <h3 className="font-heading font-bold text-2xl text-slate-800">For You</h3>
      </div>
      <div className="space-y-4">
        <div onClick={() => setTab('learn')} className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-3xl p-6 relative overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-all">
          <div className="relative z-10">
             <div className="bg-white/60 w-fit px-3 py-1 rounded-full text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-3">Latest Post</div>
             <h4 className="font-heading font-bold text-xl text-slate-800 mb-1">5 Tips for a Better Latch</h4>
             <p className="text-slate-600 text-sm">Read the full guide.</p>
          </div>
          <SafeImage src="https://images.unsplash.com/photo-1555252333-9f8e92e65df4?auto=format&fit=crop&w=300&q=80" className="absolute right-[-20px] bottom-[-20px] w-32 h-32 rounded-full object-cover opacity-50 group-hover:scale-110 transition-transform duration-700" />
        </div>
        <div onClick={() => window.open(APP_CONTENT.links.insurance, '_blank')} className="bg-gradient-to-r from-teal-50 to-teal-100 rounded-3xl p-6 relative overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-all flex justify-between items-center">
           <div>
              <h4 className="font-heading font-bold text-xl text-teal-900 mb-1">Insurance Check</h4>
              <p className="text-teal-700 text-sm font-medium">Verify coverage instantly.</p>
           </div>
           <div className="w-12 h-12 bg-white/60 rounded-full flex items-center justify-center shadow-sm"><ShieldCheck className="text-teal-600" size={24} /></div>
        </div>
      </div>
    </div>
  </div>
);

const BookScreen = () => (
  <div className="pb-32 animate-in fade-in duration-700">
    <SectionHero 
      image={APP_CONTENT.images.servicesHeader} 
      title="Services" 
      subtitle="Holistic care for you & baby."
    />
    <div className="px-6 space-y-6 mt-6">
      {APP_CONTENT.services.map(s => (
        <div key={s.id} className="group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-lg border border-slate-100 hover:shadow-2xl transition-all hover:-translate-y-1">
          <div className="h-40 relative overflow-hidden">
            <SafeImage src={s.img} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
            <div className="absolute top-4 right-4"><span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">{s.price}</span></div>
          </div>
          <div className="p-6">
            <h3 className="text-xl font-heading font-bold text-slate-800 mb-2">{s.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">{s.desc}</p>
            <button onClick={() => window.open(s.link, '_blank')} className="w-full bg-purple-50 text-purple-700 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-100 transition-colors flex items-center justify-center gap-2">View Details <ExternalLink size={14} /></button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const LibraryScreen = ({ user, triggerUpgrade }) => {
  const isPremium = user?.userData?.tier === 'premium';
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        // Fetch posts from WordPress
        const res = await fetch(APP_CONTENT.settings.wpApiUrl);
        const data = await res.json();
        
        // Transform WP data to App data
        const loadedPosts = data.map(post => ({
          id: post.id,
          title: post.title.rendered,
          excerpt: post.excerpt.rendered.replace(/<[^>]+>/g, '').substring(0, 100) + '...',
          image: post._embedded?.['wp:featuredmedia']?.[0]?.source_url || APP_CONTENT.images.library,
          link: post.link,
          // Check ACF field 'content_tier' for premium status
          locked: post.acf?.content_tier === 'premium' 
        }));
        
        setPosts(loadedPosts);
      } catch (e) {
        console.error("WP Fetch Error", e);
        // Fallback to static data if fetch fails
        setPosts(APP_CONTENT.wpPosts);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  return (
    <div className="pb-32 animate-in fade-in duration-700">
      <SectionHero 
        image={APP_CONTENT.images.resourcesHeader} 
        title="Resources" 
        subtitle="Expert advice from the blog."
      />
      <div className="px-6 space-y-6 mt-6">
        {posts && posts.length > 0 ? (
          posts.map((post) => (
            <div key={post.id} className="bg-white rounded-3xl p-4 shadow-md border border-slate-50 flex gap-4 cursor-pointer hover:shadow-xl transition-shadow" onClick={() => window.open(post.link, '_blank')}>
              <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0">
                <SafeImage src={post.image} className="w-full h-full object-cover" />
              </div>
              <div className="flex-1">
                 <h4 className="font-heading font-bold text-slate-800 leading-tight mb-2">{post.title}</h4>
                 <p className="text-xs text-slate-500 line-clamp-2 mb-2">{post.excerpt}</p>
                 <div className="flex justify-between items-center">
                   <span className="text-[10px] font-bold text-pink-500 uppercase tracking-wider flex items-center gap-1">Read Post <ArrowRight size={10} /></span>
                   {post.locked && !isPremium && (
                     <span className="text-[10px] font-bold bg-purple-100 text-purple-600 px-2 py-1 rounded-full flex items-center gap-1"><Lock size={8} /> Premium</span>
                   )}
                 </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-10 text-slate-400">Loading resources...</div>
        )}
        
        {!isPremium && (
          <div className="mt-8 bg-gradient-to-br from-purple-500 to-pink-500 p-8 rounded-3xl text-center relative overflow-hidden shadow-2xl shadow-purple-200">
            <Zap className="w-10 h-10 mx-auto mb-4 text-white animate-pulse" fill="currentColor" />
            <h3 className="font-heading font-bold text-2xl text-white mb-2">Join the Inner Circle</h3>
            <p className="text-white/90 text-sm font-medium mb-8">Unlock exclusive video classes and downloadable guides.</p>
            <button onClick={triggerUpgrade} className="w-full bg-white text-purple-600 font-bold py-4 rounded-xl uppercase tracking-widest shadow-lg hover:bg-purple-50 transition-colors">Upgrade to Unlock</button>
          </div>
        )}
      </div>
    </div>
  );
};

const ProfileScreen = ({ user, logout, triggerUpgrade, updateUser, setTab }) => {
  const fileInputRef = useRef(null);
  const isPremium = user?.userData?.tier === 'premium';

  const backgrounds = {
    default: "bg-[#FDFCFE]",
    purple: "bg-purple-50",
    pink: "bg-pink-50",
    teal: "bg-teal-50",
    sunset: "bg-gradient-to-br from-orange-50 to-pink-50",
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateUser({ avatar: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className={`pb-32 animate-in fade-in duration-700 min-h-screen`}>
      <div className="px-6 pt-16 pb-8 text-center">
        <div className="relative w-32 h-32 mx-auto mb-6">
          <div className="w-full h-full rounded-full p-1 bg-gradient-to-br from-purple-200 to-pink-200 shadow-2xl shadow-purple-100 overflow-hidden">
             {user?.userData?.avatar ? (
               <img src={user.userData.avatar} className="w-full h-full rounded-full object-cover" alt="Profile" />
             ) : (
               <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-4xl font-heading font-bold text-purple-400">
                 {user?.displayName?.[0]}
               </div>
             )}
          </div>
          <button 
            onClick={() => fileInputRef.current.click()}
            className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-lg text-slate-600 hover:text-purple-600 border border-slate-100"
          >
            <Camera size={16} />
          </button>
          <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
        </div>

        <h2 className="text-3xl font-heading font-bold text-slate-800">{user?.displayName}</h2>
        <p className="text-sm text-slate-500 mt-1">{user?.email}</p>
        <span className="inline-block mt-4 px-4 py-1 bg-white/60 border border-purple-100 rounded-full text-xs font-bold uppercase tracking-widest text-purple-600">
          {isPremium ? 'Premium Member' : 'Free Account'}
        </span>
      </div>

      <div className="px-6 mt-4">
        {/* Background Picker */}
        <div className="bg-white/60 backdrop-blur rounded-2xl p-4 mb-6 border border-slate-100 shadow-md">
          <div className="flex items-center gap-2 mb-3 text-slate-600 font-bold text-xs uppercase tracking-wide">
            <Palette size={14} /> Theme (Applies Globally)
          </div>
          <div className="flex gap-3 justify-between">
            {Object.keys(backgrounds).map((bgKey) => (
              <button 
                key={bgKey}
                onClick={() => updateUser({ bgTheme: bgKey })}
                className={`w-8 h-8 rounded-full border-2 shadow-sm ${backgrounds[bgKey]} ${user?.userData?.bgTheme === bgKey ? 'border-purple-500 scale-110 shadow-md' : 'border-slate-200'}`}
              />
            ))}
          </div>
        </div>

        {/* Premium Shortcuts */}
        {isPremium && (
          <div className="mb-6">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-3 px-1">Quick Track</h3>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setTab('track')} className="bg-white p-4 rounded-2xl shadow-sm border border-pink-50 flex items-center gap-3 hover:bg-pink-50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-pink-100 text-pink-500 flex items-center justify-center"><Timer size={16} /></div>
                <span className="text-xs font-bold text-slate-700">Feeding</span>
              </button>
              <button onClick={() => setTab('track')} className="bg-white p-4 rounded-2xl shadow-sm border border-indigo-50 flex items-center gap-3 hover:bg-indigo-50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-500 flex items-center justify-center"><MoonStar size={16} /></div>
                <span className="text-xs font-bold text-slate-700">Sleep</span>
              </button>
              <button onClick={() => setTab('track')} className="bg-white p-4 rounded-2xl shadow-sm border border-teal-50 flex items-center gap-3 hover:bg-teal-50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-500 flex items-center justify-center"><Milk size={16} /></div>
                <span className="text-xs font-bold text-slate-700">Pump</span>
              </button>
              <button onClick={() => setTab('track')} className="bg-white p-4 rounded-2xl shadow-sm border border-blue-50 flex items-center gap-3 hover:bg-blue-50 transition-colors">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-500 flex items-center justify-center"><Droplets size={16} /></div>
                <span className="text-xs font-bold text-slate-700">Diaper</span>
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {!isPremium && (
             <button onClick={triggerUpgrade} className="w-full bg-gradient-to-r from-orange-100 to-amber-100 p-1 rounded-2xl group shadow-lg">
                <div className="bg-white/60 p-5 flex items-center gap-4 rounded-xl group-hover:bg-white/80 transition-colors">
                  <Star className="text-orange-400 fill-orange-400" size={24} />
                  <div className="flex-1 text-left">
                    <h4 className="font-bold text-slate-800 uppercase text-sm">Upgrade Now</h4>
                    <p className="text-xs text-slate-500 font-medium">Unlock full access</p>
                  </div>
                  <ChevronRight className="text-slate-400" />
                </div>
             </button>
          )}
          
          <button onClick={logout} className="w-full mt-8 py-4 border-2 border-rose-100 text-rose-400 font-bold text-xs uppercase tracking-widest hover:bg-rose-50 hover:border-rose-200 rounded-xl transition-colors">Sign Out</button>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---
export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [showUpgrade, setShowUpgrade] = useState(false);
  const { user, userData, loading, login, signup, logout, redeemCode, updateUser } = useAuth();

  const currentTheme = userData?.bgTheme && THEMES[userData.bgTheme] ? THEMES[userData.bgTheme] : THEMES.default;

  if (loading) return <div className="min-h-screen bg-purple-50 flex items-center justify-center"><div className="w-12 h-12 border-4 border-purple-200 border-t-purple-500 rounded-full animate-spin"/></div>;

  if (!user) return <AuthScreen onLogin={login} onSignup={signup} />;

  return (
    <div className={`min-h-screen font-sans text-slate-900 relative transition-colors duration-500 ${currentTheme}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Montserrat:wght@400;500;700;800&display=swap');
        .font-heading { font-family: 'Playfair Display', serif; }
        .font-sans { font-family: 'Montserrat', sans-serif; }
      `}</style>

      {/* SUBTLE WATERMARK BACKGROUND */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-[0.03]" 
           style={{ backgroundImage: `url(${APP_CONTENT.brand.logo})`, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: '80%' }} 
      />

      <main className="max-w-md mx-auto min-h-screen relative shadow-2xl bg-white/50 backdrop-blur-sm border-x border-slate-100">
        {activeTab === 'home' && <HomeScreen user={user} setTab={setActiveTab} />}
        {activeTab === 'track' && <TrackerScreen user={user} />}
        {activeTab === 'book' && <BookScreen />}
        {activeTab === 'learn' && <LibraryScreen user={{...user, userData}} triggerUpgrade={() => setShowUpgrade(true)} />}
        {activeTab === 'profile' && <ProfileScreen user={{...user, userData}} logout={logout} triggerUpgrade={() => setShowUpgrade(true)} updateUser={updateUser} setTab={setActiveTab} />}
        <NavBar activeTab={activeTab} setTab={setActiveTab} />
        
        {/* UPGRADE MODAL */}
        <UpgradeModal 
          isOpen={showUpgrade} 
          onClose={() => setShowUpgrade(false)} 
          onRedeem={redeemCode} 
          userEmail={user.email}
        />
      </main>
    </div>
  );
}
