import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Home, Calendar, BookOpen, User, Lock, ChevronRight, Star, Heart, 
  Phone, MapPin, Video, Timer, Baby, Droplets, Play, Pause, 
  CheckCircle2, LogOut, ExternalLink, Image as ImageIcon, History,
  Sparkles, ShieldCheck, Zap, ArrowRight, Mail, Key, X, Check, Camera, Palette,
  Sun, Moon, Cloud, Flower2, MoonStar, Milk, Eye, EyeOff, Globe, MessageCircle, HelpCircle, ChevronDown, ChevronUp, Facebook, Lightbulb, PenTool, Book, ArrowUp, Activity, FileText, Download, Snowflake
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, signOut, updateProfile 
} from 'firebase/auth';
import { 
  getFirestore, doc, setDoc, getDoc, onSnapshot, collection, addDoc, updateDoc, query, orderBy 
} from 'firebase/firestore';

// ==========================================
// 🎨 CONTENT MANAGER & CONFIG
// ==========================================
const APP_CONTENT = {
  brand: {
    name: "My Journey",
    consultant: "Dee Miller",
    logo: "https://lactationlotus.com/wp-content/uploads/2025/08/lotus-lactation-icon.png", 
  },
  settings: {
    accessCode: "LOTUS-VIP", 
    wpApiUrl: "https://lactationlotus.com/wp-json/wp/v2/posts?_embed&per_page=20", 
  },
  links: {
    upgradePage: "https://lactationlotus.com/product/premium-membership", 
    booking: "https://intakeq.com/booking/YOUR_ID",
    insurance: "https://mytln.care/register?practiceId=0018V00002Nr2PX",
    website: "https://lactationlotus.com",
    securePortal: "https://lotuslactation.intakeq.com/portal",
    consultsPage: "https://lactationlotus.com/lactation-consultations/",
    classesPage: "https://lactationlotus.com/breastfeeding-classes/",
    facebookGroup: "https://www.facebook.com/share/g/1C4ytmYEq4/",
    milkStoragePdf: "https://lactationlotus.com/wp-content/uploads/2026/02/milk-storage-cheat-sheet.pdf"
  },
  images: {
    slideshow: [
      "https://images.pexels.com/photos/2171292/pexels-photo-2171292.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/2676166/pexels-photo-2676166.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/12487847/pexels-photo-12487847.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/28662788/pexels-photo-28662788.jpeg?auto=compress&cs=tinysrgb&w=800",
      "https://images.pexels.com/photos/8856697/pexels-photo-8856697.jpeg?auto=compress&cs=tinysrgb&w=800"
    ],
    trackerHeader: "https://lactationlotus.com/wp-content/uploads/2026/02/pexels-jon-li-1235669-2676166-scaled.jpg", 
    library: "https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=800&q=80",
    servicesHeader: "https://lactationlotus.com/wp-content/uploads/2026/02/Lotus-lactation-services-image-1.png", 
    resourcesHeader: "https://lactationlotus.com/wp-content/uploads/2026/02/jonathan-borba-4ZnH2TqDnqQ-unsplash-scaled.jpg",
    askDeeHeader: "https://lactationlotus.com/wp-content/uploads/2026/02/Dee-Miller-IBCLC-Ask-Dee.png",
    latestPostThumb: "https://lactationlotus.com/wp-content/uploads/2026/02/pexels-mart-production-7491724-scaled.jpg",
    facebookBg: "https://images.unsplash.com/photo-1615461329267-023c94f31626?auto=format&fit=crop&w=800&q=80"
  },
  tips: [
    "Skin-to-skin contact boosts oxytocin, helping your milk flow.",
    "Watch the baby, not the clock. Feed on demand!",
    "Stay hydrated! Keep a water bottle near your nursing spot.",
    "A good latch shouldn't hurt. If it pinches, break the seal and try again.",
    "Newborns have tiny tummies; frequent feeding is normal."
  ],
  services: [
    { id: "mini-consult", title: "Mini-Consult", price: "Book Now", desc: "Virtual or Telephone support for quick questions.", img: "https://lactationlotus.com/wp-content/uploads/2025/09/Mini-Consult-header.png", link: "https://lactationlotus.com/mini-consult/", type: "consult" },
    { id: "prenatal-home", title: "In-Home Prenatal Consultant", price: "Book Now", desc: "Prepare for your journey in the comfort of your home.", img: "https://lactationlotus.com/wp-content/uploads/2026/02/omurden-cengiz-G2iJF_aUws-unsplash-scaled.jpg", link: "https://lactationlotus.com/prenatal-lactation-home-visit/", type: "consult" },
    { id: "class-work", title: "Class: Back-To-Work Planning", price: "Message to Schedule", desc: "Pumping, storing, and maintaining supply.", img: "https://lactationlotus.com/wp-content/uploads/2026/02/lotus-image-9.png", link: "https://lactationlotus.com/back-to-work-breastfeeding-class-2/", type: "class" }
  ],
  faqs: [
    { q: "What is an IBCLC?", a: "IBCLC’s (International Board Certified Lactation Consultants) are certified healthcare professionals trained in the clinical management of breastfeeding." },
    { q: "Do You Accept Insurance?", a: "I work with The Lactation Network for coverage of some insurance plans." }
  ]
};

const THEMES = {
  default: { bg: "bg-[#FDFCFE]", accent: "text-purple-600", filter: "none" },
  purple: { bg: "bg-gradient-to-br from-purple-100 via-purple-50 to-white", accent: "text-purple-700", filter: "hue-rotate(240deg) contrast(1.2)" },
  pink: { bg: "bg-gradient-to-br from-pink-100 via-rose-50 to-white", accent: "text-pink-600", filter: "hue-rotate(330deg) saturate(1.5)" },
  teal: { bg: "bg-gradient-to-br from-teal-100 via-emerald-50 to-white", accent: "text-teal-700", filter: "hue-rotate(150deg) brightness(0.9)" },
  sunset: { bg: "bg-gradient-to-br from-orange-100 via-amber-50 to-rose-50", accent: "text-orange-600", filter: "hue-rotate(30deg) saturate(1.8)" },
};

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
// ⚓ CUSTOM HOOKS
// ==========================================

const useAuth = () => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cachedTier = localStorage.getItem('lotus_tier');
    if (cachedTier) {
      setUserData(prev => ({ ...(prev || {}), tier: cachedTier }));
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        setUser(currentUser);
        if (currentUser) {
          const userRef = doc(db, 'artifacts', appId, 'users', currentUser.uid, 'profile', 'main');
          const snap = await getDoc(userRef);
          
          if (snap.exists()) {
            const data = snap.data();
            if (data.tier) localStorage.setItem('lotus_tier', data.tier);
            setUserData(data);
          } else {
            const defaultData = { tier: 'free', bgTheme: 'default', name: currentUser.displayName || 'Mama', savedPosts: [] };
            await setDoc(userRef, defaultData);
            setUserData(defaultData);
          }
        } else {
          setUserData(null);
          localStorage.removeItem('lotus_tier');
        }
      } catch (err) {
        console.error("Auth State Error:", err);
      } finally {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const login = (email, password) => signInWithEmailAndPassword(auth, email, password);
  const logout = () => signOut(auth);
  
  const signup = async (name, email, password) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    const userRef = doc(db, 'artifacts', appId, 'users', cred.user.uid, 'profile', 'main');
    await setDoc(userRef, { tier: 'free', bgTheme: 'default', name: name, savedPosts: [], journeyProgress: 0 });
  };

  const updateUser = async (updates) => {
    if (!user) return;
    const userRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    await updateDoc(userRef, updates);
    setUserData(prev => ({...prev, ...updates}));
  };

  const redeemCode = async (code) => {
    if (code.trim().toUpperCase() === APP_CONTENT.settings.accessCode.toUpperCase()) {
      localStorage.setItem('lotus_tier', 'premium');
      setUserData(prev => ({ ...prev, tier: 'premium' }));
      if (user) {
        const userRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
        await setDoc(userRef, { tier: 'premium' }, { merge: true });
      }
      return true;
    }
    throw new Error("Invalid Access Code");
  };

  return { user, userData, loading, login, signup, logout, redeemCode, updateUser };
};

const useTrackerData = (userId) => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (!userId) { setLogs([]); return; }
    const q = query(collection(db, 'artifacts', appId, 'users', userId, 'logs'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLogs(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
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

const useJournalData = (userId) => {
  const [entries, setEntries] = useState([]);
  useEffect(() => {
    if (!userId) { setEntries([]); return; }
    const q = query(collection(db, 'artifacts', appId, 'users', userId, 'journal'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setEntries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsubscribe();
  }, [userId]);

  const addEntry = async (text) => {
    if (!userId || !text.trim()) return;
    await addDoc(collection(db, 'artifacts', appId, 'users', userId, 'journal'), {
      timestamp: new Date().toISOString(),
      text
    });
  };
  return { entries, addEntry };
};

// ==========================================
// 🧩 COMPONENTS
// ==========================================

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

const TipsCarousel = () => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % APP_CONTENT.tips.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-50 flex items-start gap-4 mb-6">
      <div className="bg-yellow-100 p-2 rounded-full text-yellow-600 shrink-0">
        <Lightbulb size={20} />
      </div>
      <div className="flex-1">
        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-1">Daily Tip</h4>
        <p key={index} className="text-sm text-slate-700 font-medium leading-relaxed animate-in fade-in duration-500">
          {APP_CONTENT.tips[index]}
        </p>
      </div>
    </div>
  );
};

const SlideshowHeader = ({ images, height = "h-[340px]", children }) => {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <div className={`relative ${height} bg-slate-100 rounded-b-[40px] overflow-hidden shadow-xl transition-all duration-1000`}>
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
    <div className="absolute top-4 left-6">
       <img src={APP_CONTENT.brand.logo} className="w-8 h-8 object-contain opacity-80" alt="logo" />
    </div>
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
    <div className="fixed bottom-0 left-0 right-0 z-[100] flex justify-center pb-safe bg-white border-t border-purple-50 pt-2 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      <div className="w-full max-w-md flex justify-between px-6">
        {tabs.map(t => (
          <button 
            key={t.id} 
            onClick={() => { setTab(t.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 ${activeTab === t.id ? 'text-purple-600' : 'text-slate-400'}`}
          >
            <t.icon size={24} strokeWidth={activeTab === t.id ? 2.5 : 2} />
            <span className={`text-[10px] font-bold uppercase tracking-wider ${activeTab === t.id ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

// ==========================================
// 📂 MODALS
// ==========================================

const JournalModal = ({ isOpen, onClose, addEntry }) => {
  const [text, setText] = useState("");
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400"><X size={24} /></button>
        <h3 className="text-xl font-heading font-bold text-slate-800 mb-4">Journal Entry</h3>
        <textarea className="w-full h-32 p-3 border border-slate-200 rounded-xl mb-4 text-sm" placeholder="How are you feeling today?" value={text} onChange={(e) => setText(e.target.value)} />
        <button onClick={() => { addEntry(text); setText(""); onClose(); }} className="w-full bg-purple-600 text-white font-bold py-3 rounded-xl">Save Entry</button>
      </div>
    </div>
  );
};

const PostModal = ({ post, onClose }) => {
  if (!post) return null;
  return (
    <div className="fixed inset-0 z-[110] bg-white animate-in slide-in-from-bottom duration-300 flex flex-col">
      <div className="relative h-64 shrink-0">
        <SafeImage src={post.image} className="w-full h-full object-cover" />
        <button onClick={onClose} className="absolute top-4 right-4 bg-black/30 backdrop-blur text-white p-2 rounded-full"><X size={24} /></button>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
        <div className="absolute bottom-6 left-6 right-6"><h2 className="text-2xl font-bold text-white font-heading leading-tight">{post.title}</h2></div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 pb-32 bg-white">
        <div className="prose prose-purple max-w-none text-slate-600" dangerouslySetInnerHTML={{ __html: post.content }} />
      </div>
    </div>
  );
};

// ==========================================
// 🏠 SCREENS
// ==========================================

const TrackerScreen = ({ user, userData, updateUser, triggerUpgrade, logs, addLog }) => {
  const isPremium = userData?.tier === 'premium';
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [side, setSide] = useState('left');
  const [weightInput, setWeightInput] = useState('');
  const intervalRef = useRef(null);

  const nextSide = useMemo(() => {
    const lastFeed = logs.find(l => l.type === 'feed');
    return lastFeed?.side === 'left' ? 'Right' : 'Left';
  }, [logs]);

  const visibleLogs = useMemo(() => {
    if (isPremium) return logs;
    const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);
    return logs.filter(l => new Date(l.timestamp) > cutoff);
  }, [logs, isPremium]);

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

  const formatTime = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleGrowthLog = () => {
    if (!weightInput) return;
    const newGrowth = [{date: new Date().toLocaleDateString(), weight: Number(weightInput)}, ...(userData?.growth || [])];
    updateUser({growth: newGrowth});
    setWeightInput('');
  };

  return (
    <div className="pb-32 animate-in fade-in duration-500 min-h-screen relative">
      <SectionHero image={APP_CONTENT.images.trackerHeader} title="Trackers" subtitle="Feeding & Diapers" />
      <div className="px-6 pt-6 space-y-6">
        {isPremium && (
           <div className="bg-purple-100 rounded-3xl p-5 shadow-md">
             <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-bold text-purple-800">Next side: {nextSide}</p>
                <Timer size={18} />
             </div>
             <div className="flex gap-2">
                <input type="number" value={weightInput} onChange={(e) => setWeightInput(e.target.value)} placeholder="Baby Lbs" className="flex-1 p-2 rounded-lg text-sm" />
                <button onClick={handleGrowthLog} className="bg-purple-600 text-white px-3 rounded-lg text-xs font-bold">Log</button>
             </div>
           </div>
        )}

        <div className="bg-white rounded-3xl p-6 text-center shadow-lg">
          <div className="font-mono text-5xl font-light mb-6">{formatTime(timer)}</div>
          <div className="flex justify-center gap-6 mb-6">
            {['left', 'right'].map((s) => (
              <button key={s} onClick={() => setSide(s)} className={`w-12 h-12 rounded-2xl font-bold ${side === s ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{s[0].toUpperCase()}</button>
            ))}
          </div>
          <button onClick={toggleTimer} className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 ${isActive ? 'bg-rose-100 text-rose-600' : 'bg-purple-600 text-white'}`}>
            {isActive ? <Pause size={18} /> : <Play size={18} />} {isActive ? "Finish Feed" : "Start Timer"}
          </button>
        </div>

        <div className="space-y-2">
          <h3 className="font-bold text-slate-800">History</h3>
          {visibleLogs.map(log => (
            <div key={log.id} className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm">
              <span className="text-sm font-medium capitalize">{log.type} - {log.side || log.subtype || ""}</span>
              <span className="text-xs text-slate-400">{new Date(log.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
            </div>
          ))}
          {!isPremium && logs.length > visibleLogs.length && (
            <button onClick={triggerUpgrade} className="w-full py-3 text-purple-600 font-bold text-xs bg-purple-50 rounded-xl flex items-center justify-center gap-2">
              <Lock size={14} /> View Full History (Premium)
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 🚀 MAIN APP COMPONENT
// ==========================================

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [showJournal, setShowJournal] = useState(false);
  const [viewingPost, setViewingPost] = useState(null);
  
  const { user, userData, loading, login, signup, logout, redeemCode, updateUser } = useAuth();
  const { logs, addLog } = useTrackerData(user?.uid);
  const { addEntry } = useJournalData(user?.uid);

  const currentTheme = useMemo(() => (userData?.bgTheme && THEMES[userData.bgTheme] ? THEMES[userData.bgTheme] : THEMES.default), [userData?.bgTheme]);

  if (loading) return <div className="min-h-screen bg-purple-50 flex items-center justify-center"><div className="w-12 h-12 border-4 border-t-purple-500 rounded-full animate-spin"/></div>;

  // Placeholder Auth (You'd keep your AuthScreen here)
  if (!user) return <div className="p-10 text-center"><button onClick={() => login("test@test.com", "password")}>Sign In (Demo)</button></div>;

  return (
    <div className={`min-h-screen font-sans transition-colors duration-500 ${currentTheme.bg}`}>
      <main className="max-w-md mx-auto min-h-screen relative shadow-2xl bg-white/50 backdrop-blur-sm">
        
        {activeTab === 'home' && (
          <div className="pb-32">
            <SlideshowHeader images={APP_CONTENT.images.slideshow}>
               <div className="absolute bottom-0 p-8 text-white">
                 <h1 className="text-3xl font-heading font-bold mb-2">Welcome Back, {user.displayName?.split(' ')[0] || 'Mama'}</h1>
                 <button onClick={() => setActiveTab('track')} className="bg-white text-purple-600 px-6 py-3 rounded-xl font-bold text-xs uppercase">Track Progress</button>
               </div>
            </SlideshowHeader>
            <div className="px-6 mt-8">
              <TipsCarousel />
              <button onClick={() => setShowJournal(true)} className="w-full bg-purple-50 p-6 rounded-3xl flex items-center justify-between shadow-sm">
                <span className="font-bold text-purple-800">Write in Journal</span>
                <PenTool className="text-purple-600" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'track' && (
          <TrackerScreen 
            user={user} 
            userData={userData} 
            updateUser={updateUser} 
            triggerUpgrade={() => setShowUpgrade(true)} 
            logs={logs} 
            addLog={addLog} 
          />
        )}

        <NavBar activeTab={activeTab} setTab={setActiveTab} />

        <JournalModal isOpen={showJournal} onClose={() => setShowJournal(false)} addEntry={addEntry} />
        <PostModal post={viewingPost} onClose={() => setViewingPost(null)} />
        {/* Add UpgradeModal, BookingModal, etc here */}
      </main>
    </div>
  );
}
