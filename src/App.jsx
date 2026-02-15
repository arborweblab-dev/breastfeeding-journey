import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Home, Calendar, BookOpen, User, Lock, ChevronRight, Star, Heart, 
  Phone, MapPin, Video, Timer, Baby, Droplets, Play, Pause, 
  CheckCircle2, LogOut, ExternalLink, Image as ImageIcon, History,
  Sparkles, ShieldCheck, Zap, ArrowRight, Mail, Key, X, Check, Camera, Palette,
  Sun, Moon, Cloud, Flower2, MoonStar, Milk, Eye, EyeOff, Globe, MessageCircle, HelpCircle, ChevronDown, ChevronUp, Facebook, Lightbulb, PenTool, Book, ArrowUp, Activity, FileText, Download, Snowflake, Utensils, Smile, Meh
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
    trackerBg: "https://images.pexels.com/photos/12487847/pexels-photo-12487847.jpeg?auto=compress&cs=tinysrgb&w=800",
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
  wpPosts: [], 
  services: [
    {
      id: "mini-consult",
      title: "Mini-Consult",
      price: "Book Now",
      desc: "Virtual or Telephone support for quick questions.",
      img: "https://lactationlotus.com/wp-content/uploads/2025/09/Mini-Consult-header.png",
      link: "https://lactationlotus.com/mini-consult/",
      type: "consult"
    },
    {
      id: "prenatal-home",
      title: "In-Home Prenatal Consultant",
      price: "Book Now",
      desc: "Prepare for your journey in the comfort of your home.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/omurden-cengiz-G2iJF_aUws-unsplash-scaled.jpg",
      link: "https://lactationlotus.com/prenatal-lactation-home-visit/",
      type: "consult"
    },
    {
      id: "prenatal-virtual",
      title: "Virtual Prenatal Consultation",
      price: "Book Now",
      desc: "Expert guidance to get ready for baby, online.",
      img: "https://lactationlotus.com/wp-content/uploads/2025/09/pexels-garonpiceli-2100337-scaled.jpg",
      link: "https://lactationlotus.com/prenatal-lactation-virtual/",
      type: "consult"
    },
    {
      id: "postpartum-home-new",
      title: "In-Home Initial Postpartum (New Family)",
      price: "Book Now",
      desc: "Comprehensive support for new parents.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/pexels-helenalopes-7943124-scaled.jpg",
      link: "https://lactationlotus.com/initial-postpartum-lactation-new-family-in-home/",
      type: "consult"
    },
    {
      id: "postpartum-home-return",
      title: "In-Home Postpartum (Returning Family)",
      price: "Book Now",
      desc: "Support for your growing family.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/pexels-mart-production-7491724-scaled.jpg",
      link: "https://lactationlotus.com/initial-postpartum-lactation-returning-in-home/",
      type: "consult"
    },
    {
      id: "postpartum-virtual-new",
      title: "Virtual Initial Postpartum (New Family)",
      price: "Book Now",
      desc: "Expert care via secure video chat.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/jonathan-borba-4ZnH2TqDnqQ-unsplash-scaled.jpg",
      link: "https://lactationlotus.com/initial-postpartum-lactation-new-family-virtual/",
      type: "consult"
    },
    {
      id: "postpartum-virtual-return",
      title: "Virtual Initial Postpartum (Returning)",
      price: "Book Now",
      desc: "Refresh your knowledge and troubleshoot.",
      img: "https://lactationlotus.com/wp-content/uploads/2025/10/pexels-wendywei-3074935-scaled.jpg",
      link: "https://lactationlotus.com/initial-postpartum-lactation-returning-virtual/",
      type: "consult"
    },
    {
      id: "followup-virtual",
      title: "Virtual Follow-Up Visit",
      price: "Book Now",
      desc: "Check-in on your progress.",
      img: "https://lactationlotus.com/wp-content/uploads/2025/10/pexels-jonathanborba-3279208-scaled.jpg",
      link: "https://lactationlotus.com/virtual-follow-up-consultation/",
      type: "consult"
    },
    {
      id: "followup-home",
      title: "In-Home Follow-Up Consult",
      price: "Book Now",
      desc: "Adjusting the plan in person.",
      img: "https://lactationlotus.com/wp-content/uploads/2025/09/pexels-ekaterina-bolovtsova-4868548-scaled.jpg",
      link: "https://lactationlotus.com/in-home-follow-up-consultation/",
      type: "consult"
    },
    // CLASSES
    {
      id: "class-birth-prep",
      title: "Class: Birth & Breastfeeding Basics",
      price: "Message to Schedule",
      desc: "Private virtual session with Dee. Schedule at your convenience.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/lotus-image-4.png",
      link: "https://lactationlotus.com/preparing-for-birthing-breastfeeding-class/",
      type: "class"
    },
    {
      id: "class-prenatal",
      title: "Class: Virtual Prenatal Breastfeeding",
      price: "Message to Schedule",
      desc: "Learn the fundamentals before baby arrives.",
      img: "https://lactationlotus.com/wp-content/uploads/2025/10/pexels-william-fortunato-6392810-scaled.jpg",
      link: "https://lactationlotus.com/virtual-prenatal-breastfeeding-class/",
      type: "class"
    },
    {
      id: "class-newborn",
      title: "Class: Newborn & Postpartum Care",
      price: "Message to Schedule",
      desc: "What to expect in the 4th trimester.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/pexels-mart-production-7491340-scaled.jpg",
      link: "https://lactationlotus.com/newborn-and-postpartum-care-breastfeeding-class/",
      type: "class"
    },
    {
      id: "class-work",
      title: "Class: Back-To-Work Planning",
      price: "Message to Schedule",
      desc: "Pumping, storing, and maintaining supply.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/lotus-image-9.png", 
      link: "https://lactationlotus.com/back-to-work-breastfeeding-class-2/", 
      type: "class"
    }
  ],
  faqs: [
    {
        q: "What is an IBCLC?",
        a: "IBCLC’s (International Board Certified Lactation Consultants) are certified healthcare professionals trained in the clinical management of breastfeeding."
    },
    {
        q: "My Breastfeeding issues seem unsolvable, how can you help?",
        a: "Dee Miller of Lotus Lactation has been assisting mothers and babies with breastfeeding for years. She's seen many complicated issues and have helped many families overcome them."
    },
    {
        q: "Do You Accept Insurance?",
        a: "Under the Affordable Care Act, many insurance companies are required to cover preventative lactation services without any additional costs or copays. I work with The Lactation Network for coverage of some insurance plans."
    },
    {
        q: "Will You Wear a Mask at our Visit?",
        a: "I absolutely will be wearing a mask at our in-home visit. I take the healthcare of my clients and their families very seriously."
    }
  ]
};

// ==========================================
// 🌈 THEMES & CONFIG
// ==========================================
const THEMES = {
  default: {
    bg: "bg-[#FDFCFE]",
    accent: "text-purple-600",
    filter: "none"
  },
  purple: {
    bg: "bg-gradient-to-br from-purple-100 via-purple-50 to-white",
    accent: "text-purple-700",
    filter: "hue-rotate(240deg) contrast(1.2)"
  },
  pink: {
    bg: "bg-gradient-to-br from-pink-100 via-rose-50 to-white",
    accent: "text-pink-600",
    filter: "hue-rotate(330deg) saturate(1.5)"
  },
  teal: {
    bg: "bg-gradient-to-br from-teal-100 via-emerald-50 to-white",
    accent: "text-teal-700",
    filter: "hue-rotate(150deg) brightness(0.9)"
  },
  sunset: {
    bg: "bg-gradient-to-br from-orange-100 via-amber-50 to-rose-50",
    accent: "text-orange-600",
    filter: "hue-rotate(30deg) saturate(1.8)"
  },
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
// 🔐 CLOUD AUTH SYSTEM
// ==========================================
const useAuth = () => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check LocalStorage first for instant Premium status
  useEffect(() => {
    const cachedTier = localStorage.getItem('lotus_tier');
    if (cachedTier) {
      setUserData(prev => ({ ...(prev || {}), tier: cachedTier }));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      try {
        setUser(currentUser);
        if (currentUser) {
          const userRef = doc(db, 'artifacts', appId, 'users', currentUser.uid, 'profile', 'main');
          
          try {
            const snap = await getDoc(userRef);
            if (snap.exists()) {
              const data = snap.data();
              // Sync local storage if needed
              if (data.tier) localStorage.setItem('lotus_tier', data.tier);
              setUserData(data);
            } else {
              const defaultData = { tier: 'free', bgTheme: 'default', name: currentUser.displayName || 'Mama', savedPosts: [], journeyProgress: 0, stashCount: 0 };
              await setDoc(userRef, defaultData);
              setUserData(defaultData);
            }
          } catch (dbErr) {
            console.warn("Using default profile due to DB access:", dbErr);
            // Don't overwrite if we have local cache
            setUserData(prev => prev || { tier: 'free', bgTheme: 'default', name: currentUser.displayName || 'Mama', savedPosts: [], journeyProgress: 0, stashCount: 0 });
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

  // Separate effect for real-time profile updates
  useEffect(() => {
    if (!user) return;
    const userRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    const unsubscribe = onSnapshot(userRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        if (data.tier) localStorage.setItem('lotus_tier', data.tier);
        setUserData(data);
      }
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
    await setDoc(userRef, { tier: 'free', bgTheme: 'default', name: name, savedPosts: [], journeyProgress: 0 });
  };

  const logout = async () => {
    await signOut(auth);
    localStorage.removeItem('lotus_tier');
  };

  const updateUser = async (updates) => {
    if (!user) return;
    setUserData(prev => ({...prev, ...updates})); // Optimistic update
    const userRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    await updateDoc(userRef, updates);
  };

  const toggleSavedPost = async (postId) => {
    if (!userData) return;
    const currentSaved = userData.savedPosts || [];
    const newSaved = currentSaved.includes(postId) 
      ? currentSaved.filter(id => id !== postId)
      : [...currentSaved, postId];
    await updateUser({ savedPosts: newSaved });
  };

  const redeemCode = async (code) => {
    if (code.trim().toUpperCase() === APP_CONTENT.settings.accessCode.toUpperCase()) {
      // Instant Update via LocalStorage/State first
      localStorage.setItem('lotus_tier', 'premium');
      if (userData) setUserData(prev => ({ ...prev, tier: 'premium' }));
      else setUserData({ tier: 'premium' }); 
      
      // Then try DB using setDoc with merge to ensure it never fails due to missing document
      if (user) {
         const userRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
         await setDoc(userRef, { tier: 'premium' }, { merge: true });
      }
      return true;
    } else {
      throw new Error("Invalid Access Code");
    }
  };

  return { user, userData, loading, login, signup, logout, redeemCode, updateUser, toggleSavedPost };
};

const useTrackerData = (userId) => {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    if (!userId) {
      setLogs([]);
      return;
    }
    const q = query(collection(db, 'artifacts', appId, 'users', userId, 'logs'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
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

const useJournalData = (userId) => {
  const [entries, setEntries] = useState([]);
  useEffect(() => {
    if (!userId) { setEntries([]); return; }
    const q = query(collection(db, 'artifacts', appId, 'users', userId, 'journal'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setEntries(data);
    }, (err) => console.log("Journal sync error:", err));
    return () => unsubscribe();
  }, [userId]);

  const addEntry = async (text) => {
    if (!userId) return;
    await addDoc(collection(db, 'artifacts', appId, 'users', userId, 'journal'), {
      timestamp: new Date().toISOString(),
      text
    });
  };
  return { entries, addEntry };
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
        <p className="text-sm text-slate-700 font-medium leading-relaxed animate-in fade-in duration-500 key={index}">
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
  }, [images]);

  return (
    <div className={`relative ${height} bg-slate-100 rounded-b-[40px] overflow-hidden shadow-xl shadow-purple-200/50 transition-all duration-1000`}>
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
            onClick={() => {
              setTab(t.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all duration-300 ${activeTab === t.id ? 'text-purple-600' : 'text-slate-400 hover:text-purple-400'}`}
          >
            <t.icon size={24} strokeWidth={activeTab === t.id ? 2.5 : 2} className={activeTab === t.id ? "drop-shadow-sm" : ""} />
            <span className={`text-[10px] font-bold uppercase tracking-wider ${activeTab === t.id ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const BackToTop = () => {
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const toggle = () => setVisible(window.scrollY > 300);
        window.addEventListener('scroll', toggle);
        return () => window.removeEventListener('scroll', toggle);
    }, []);
    return (
        <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className={`fixed bottom-24 right-6 z-[90] bg-white p-3 rounded-full shadow-lg text-purple-600 border border-purple-100 transition-all duration-300 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}
        >
            <ArrowUp size={20} />
        </button>
    );
};

const FAQAccordion = () => {
    const [openIndex, setOpenIndex] = useState(null);
    return (
        <div className="space-y-4">
            {APP_CONTENT.faqs.map((faq, index) => (
                <div key={index} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                    <button onClick={() => setOpenIndex(openIndex === index ? null : index)} className="w-full flex justify-between items-center text-left">
                        <span className="font-bold text-slate-800 text-sm pr-4">{faq.q}</span>
                        {openIndex === index ? <ChevronUp size={16} className="text-purple-600 shrink-0" /> : <ChevronDown size={16} className="text-slate-400 shrink-0" />}
                    </button>
                    {openIndex === index && <div className="mt-3 pt-3 border-t border-slate-50 text-xs text-slate-600 leading-relaxed animate-in fade-in slide-in-from-top-1">{faq.a}</div>}
                </div>
            ))}
        </div>
    );
};


// --- MODALS ---

const TrackerModal = ({ isOpen, onClose, type, addLog }) => {
    const [formData, setFormData] = useState({});
    
    if (!isOpen) return null;

    const handleSubmit = () => {
        addLog({ type, ...formData });
        setFormData({});
        onClose();
    };

    const renderContent = () => {
        switch(type) {
            case 'bottle':
                return (
                    <div className="space-y-4">
                         <div className="grid grid-cols-2 gap-3">
                             <button onClick={() => setFormData({...formData, subtype: 'milk'})} className={`p-3 rounded-xl border font-bold text-sm ${formData.subtype === 'milk' ? 'bg-purple-100 border-purple-400 text-purple-700' : 'border-slate-200 text-slate-500'}`}>Breastmilk</button>
                             <button onClick={() => setFormData({...formData, subtype: 'formula'})} className={`p-3 rounded-xl border font-bold text-sm ${formData.subtype === 'formula' ? 'bg-teal-100 border-teal-400 text-teal-700' : 'border-slate-200 text-slate-500'}`}>Formula</button>
                         </div>
                         <div className="flex gap-2 items-center">
                            <input type="number" placeholder="Amount (oz)" className="flex-1 p-3 border rounded-xl" onChange={e => setFormData({...formData, amount: e.target.value})} />
                            <span className="font-bold text-slate-500">oz</span>
                         </div>
                    </div>
                );
            case 'pump':
                return (
                    <div className="space-y-4">
                         <div className="flex gap-3">
                            <div className="flex-1"><label className="text-xs font-bold text-slate-500">Left (oz)</label><input type="number" className="w-full p-3 border rounded-xl mt-1" onChange={e => setFormData({...formData, leftAmount: e.target.value})} /></div>
                            <div className="flex-1"><label className="text-xs font-bold text-slate-500">Right (oz)</label><input type="number" className="w-full p-3 border rounded-xl mt-1" onChange={e => setFormData({...formData, rightAmount: e.target.value})} /></div>
                         </div>
                         <div><label className="text-xs font-bold text-slate-500">Duration (min)</label><input type="number" className="w-full p-3 border rounded-xl mt-1" onChange={e => setFormData({...formData, duration: e.target.value})} /></div>
                    </div>
                );
            case 'solids':
                 return (
                    <div className="space-y-3">
                        <input type="text" placeholder="Food item (e.g. Avocado)" className="w-full p-3 border rounded-xl" onChange={e => setFormData({...formData, food: e.target.value})} />
                        <textarea placeholder="Notes (reactions, quantity...)" className="w-full p-3 border rounded-xl h-24" onChange={e => setFormData({...formData, notes: e.target.value})}></textarea>
                    </div>
                 );
            case 'mood':
                return (
                    <div className="grid grid-cols-3 gap-3">
                        {['Calm', 'Fussy', 'Gassy', 'Happy', 'Sleepy', 'Crying'].map(m => (
                            <button key={m} onClick={() => { addLog({type: 'mood', value: m}); onClose(); }} className="p-3 rounded-xl bg-slate-50 hover:bg-purple-50 text-slate-600 font-medium text-xs flex flex-col items-center gap-1">
                                {m === 'Calm' ? <Smile size={20}/> : m === 'Fussy' ? <Meh size={20}/> : m === 'Happy' ? <Sun size={20}/> : <Activity size={20}/>}
                                {m}
                            </button>
                        ))}
                    </div>
                );
            default: return null;
        }
    };

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl relative">
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={24} /></button>
            <h3 className="text-xl font-heading font-bold text-slate-800 mb-4 capitalize">{type === 'pump' ? 'Log Pump Session' : type === 'bottle' ? 'Log Bottle' : type === 'solids' ? 'Log Solids' : 'Log Mood'}</h3>
            {renderContent()}
            {type !== 'mood' && (
                <button onClick={handleSubmit} className="w-full bg-purple-600 text-white font-bold py-3 rounded-xl mt-4">Save Entry</button>
            )}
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
        <button onClick={onClose} className="absolute top-4 right-4 bg-black/30 backdrop-blur text-white p-2 rounded-full hover:bg-black/50"><X size={24} /></button>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
        <div className="absolute bottom-6 left-6 right-6"><h2 className="text-2xl font-bold text-white font-heading leading-tight">{post.title}</h2></div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 pb-32 bg-white">
        <div className="prose prose-lg prose-purple max-w-none text-slate-600 prose-headings:font-heading prose-headings:text-purple-800 prose-headings:font-bold prose-h1:text-3xl prose-h2:text-2xl prose-h3:text-xl prose-p:leading-relaxed prose-p:mb-6 prose-img:rounded-3xl prose-img:shadow-lg prose-img:my-8 prose-img:w-full prose-img:object-cover prose-a:text-purple-600 prose-a:font-bold prose-a:no-underline hover:prose-a:underline" dangerouslySetInnerHTML={{ __html: post.content }} />
        <div className="mt-12 bg-purple-50 p-6 rounded-3xl border border-purple-100 text-center">
          <h3 className="font-heading font-bold text-slate-800 mb-2">Inspired to learn more?</h3>
          <p className="text-sm text-slate-500 mb-4">Book a consultation or class with Dee today.</p>
          <button onClick={() => window.open(APP_CONTENT.links.consultsPage, '_blank')} className="w-full bg-purple-600 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-purple-700 transition-colors">Book Now</button>
        </div>
      </div>
    </div>
  );
};

const BookingModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl relative animate-in zoom-in-95 duration-300">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
          <X size={24} />
        </button>
        <h3 className="text-xl font-heading font-bold text-slate-800 mb-4 text-center">Start Your Journey</h3>
        
        <div className="space-y-3">
          <button 
            onClick={() => window.open(APP_CONTENT.links.consultsPage, '_blank')}
            className="w-full bg-gradient-to-r from-purple-500 to-indigo-500 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between group hover:scale-[1.02] transition-transform"
          >
             <div className="flex items-center gap-3">
               <div className="bg-white/20 p-2 rounded-full"><Star className="text-white" size={20} /></div>
               <div className="text-left">
                 <span className="block font-bold text-sm">Consultations</span>
                 <span className="text-[10px] opacity-90">In-home & Virtual</span>
               </div>
             </div>
             <ChevronRight className="text-white/80" />
          </button>
          
          <button 
            onClick={() => window.open(APP_CONTENT.links.classesPage, '_blank')}
            className="w-full bg-gradient-to-r from-teal-400 to-emerald-400 text-white p-4 rounded-2xl shadow-lg flex items-center justify-between group hover:scale-[1.02] transition-transform"
          >
             <div className="flex items-center gap-3">
               <div className="bg-white/20 p-2 rounded-full"><BookOpen className="text-white" size={20} /></div>
               <div className="text-left">
                 <span className="block font-bold text-sm">Virtual Classes</span>
                 <span className="text-[10px] opacity-90">Prenatal & Postpartum</span>
               </div>
             </div>
             <ChevronRight className="text-white/80" />
          </button>
        </div>
      </div>
    </div>
  );
};

const JournalModal = ({ isOpen, onClose, addEntry }) => {
  const [text, setText] = useState("");
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-3xl w-full max-w-sm p-6 shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"><X size={24} /></button>
        <h3 className="text-xl font-heading font-bold text-slate-800 mb-4">Journal Entry</h3>
        <textarea 
          className="w-full h-32 p-3 border border-slate-200 rounded-xl mb-4 text-sm focus:outline-purple-500" 
          placeholder="How are you feeling today?" 
          value={text} 
          onChange={(e) => setText(e.target.value)} 
        />
        <button onClick={() => { addEntry(text); setText(""); onClose(); }} className="w-full bg-purple-600 text-white font-bold py-3 rounded-xl">Save Entry</button>
      </div>
    </div>
  );
};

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
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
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
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
                <Star className="text-purple-500 fill-purple-500" size={32} />
              </div>
              <h3 className="text-2xl font-heading font-bold text-slate-800 mb-1">Go Premium</h3>
              <p className="text-slate-500 text-sm font-medium">Elevate your breastfeeding journey.</p>
            </div>

            {/* Feature Summary */}
            <div className="text-left bg-purple-50 p-5 rounded-2xl mb-6 space-y-4 shadow-inner border border-purple-100">
              <h4 className="font-bold text-purple-900 text-sm flex items-center gap-2"><Sparkles size={16} className="text-purple-500"/> What's Included:</h4>
              <ul className="text-xs text-purple-800 space-y-3 font-medium">
                <li className="flex gap-3 items-start"><CheckCircle2 size={16} className="text-purple-500 shrink-0 mt-0.5"/> <span><strong>Unlimited Tracking History</strong></span></li>
                <li className="flex gap-3 items-start"><CheckCircle2 size={16} className="text-purple-500 shrink-0 mt-0.5"/> <span><strong>Full Freezer Stash Management</strong></span></li>
                <li className="flex gap-3 items-start"><CheckCircle2 size={16} className="text-purple-500 shrink-0 mt-0.5"/> <span><strong>Exclusive Downloadable Guides & Checklists</strong></span></li>
                <li className="flex gap-3 items-start"><CheckCircle2 size={16} className="text-purple-500 shrink-0 mt-0.5"/> <span><strong>Premium Resources & Blogs</strong></span></li>
              </ul>
            </div>

            <div className="space-y-4">
              <button 
                onClick={() => window.open(APP_CONTENT.links.upgradePage, '_blank')}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 rounded-xl shadow-xl shadow-purple-200 hover:scale-[1.02] transition-transform flex items-center justify-center gap-2 uppercase tracking-wide text-sm"
              >
                Purchase Access <ExternalLink size={16} />
              </button>

              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100"></div>
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white px-2 text-slate-400 font-bold tracking-widest">Or enter code</span>
                </div>
              </div>

              <div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    placeholder="ENTER CODE" 
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:border-purple-400 text-slate-800 font-bold uppercase tracking-widest text-sm"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                  <button 
                    onClick={handleRedeem}
                    disabled={!code || loading}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-5 rounded-xl font-bold disabled:opacity-50 uppercase tracking-wider text-sm shadow-md"
                  >
                    {loading ? "..." : "Go"}
                  </button>
                </div>
                {error && <p className="text-rose-500 text-xs mt-3 text-center font-bold bg-rose-50 py-2 rounded-lg">{error}</p>}
                <p className="text-[10px] text-center text-slate-400 mt-3 font-medium">Purchased already? Use your email: <strong className="text-purple-500">{userEmail}</strong></p>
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

const TrackerScreen = ({ user, userData, updateUser, triggerUpgrade }) => {
  const isPremium = userData?.tier === 'premium';
  const [timer, setTimer] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [side, setSide] = useState('left');
  const [sleepTimer, setSleepTimer] = useState(0);
  const [isSleepActive, setIsSleepActive] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'pump', 'bottle', 'solids', 'mood'
  const [tummyTimer, setTummyTimer] = useState(0);
  const [isTummyActive, setIsTummyActive] = useState(false);
  const [weightInput, setWeightInput] = useState(''); // Added here for Growth Tracker

  const intervalRef = useRef(null);
  const sleepRef = useRef(null);
  const tummyRef = useRef(null);
  const { logs, addLog } = useTrackerData(user?.uid);

  useEffect(() => {
     return () => {
         clearInterval(intervalRef.current); 
         clearInterval(sleepRef.current); 
         clearInterval(tummyRef.current); 
     };
  }, []);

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

  const toggleTummyTime = () => {
    if (isTummyActive) {
        clearInterval(tummyRef.current);
        setIsTummyActive(false);
        addLog({ type: 'tummy_time', duration: tummyTimer });
        setTummyTimer(0);
    } else {
        setIsTummyActive(true);
        tummyRef.current = setInterval(() => setTummyTimer(t => t + 1), 1000);
    }
  };

  const handlePremiumFeature = (type) => {
      if (isPremium) {
          if (type === 'tummy') toggleTummyTime();
          else setActiveModal(type);
      } else {
          triggerUpgrade();
      }
  };

  const formatTime = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleGrowthLog = () => {
    if (!weightInput) return;
    const newGrowth = [{date: new Date().toLocaleDateString(), weight: weightInput}, ...(userData?.growth || [])];
    updateUser({growth: newGrowth});
    setWeightInput('');
  };

  return (
    <div className="pb-32 animate-in fade-in duration-500 min-h-screen relative">
      <div className="fixed inset-0 z-0">
        <SectionHero 
          image={APP_CONTENT.images.trackerHeader} 
          title="Trackers" 
          subtitle="Feeding, sleep & diapers" 
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/80 to-pink-50/90 top-[120px]"></div>
      </div>

      <div className="relative z-10 pt-48">
        
        {/* PREMIUM FEATURES SECTION */}
        {isPremium && (
          <div className="px-6 mb-6">
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-3xl p-5 shadow-md border border-purple-50 relative overflow-hidden">
               <div className="flex items-center gap-2 mb-3 text-purple-800 font-bold font-heading text-lg">
                 <Sparkles size={18} className="text-purple-500" /> Premium Tools
               </div>
               
               {/* Smart Reminder */}
               <div className="bg-white/70 p-4 rounded-2xl mb-3 flex items-center justify-between shadow-sm">
                 <div>
                   <p className="text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-0.5">Smart Reminder</p>
                   <p className="text-sm font-medium text-slate-700">Next side: <strong className="text-purple-800">{nextSide}</strong></p>
                 </div>
                 <div className="w-10 h-10 bg-purple-200 rounded-full flex items-center justify-center text-purple-600">
                    <Timer size={18} />
                 </div>
               </div>

               {/* Growth Tracker - ADDED TO TRACKER PAGE */}
               <div className="bg-white/70 p-4 rounded-2xl mb-3 shadow-sm">
                 <div className="flex items-center justify-between mb-2">
                    <div>
                        <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-0.5">Growth Tracker</p>
                        <p className="text-sm font-medium text-slate-700">Log Baby's Weight</p>
                    </div>
                    <Activity size={18} className="text-indigo-400"/>
                 </div>
                 <div className="flex gap-2">
                    <input 
                      type="number" 
                      value={weightInput}
                      onChange={(e) => setWeightInput(e.target.value)}
                      placeholder="Lbs" 
                      className="flex-1 bg-white p-2 rounded-lg text-sm border border-indigo-100 focus:ring-2 ring-indigo-200 outline-none" 
                    />
                    <button onClick={handleGrowthLog} className="bg-indigo-500 text-white px-3 rounded-lg font-bold text-xs uppercase hover:bg-indigo-600">Save</button>
                 </div>
               </div>

               {/* Stash Inventory */}
               <div className="bg-white/70 p-4 rounded-2xl flex items-center justify-between shadow-sm">
                 <div>
                   <p className="text-[10px] font-bold text-teal-600 uppercase tracking-widest mb-0.5">Stash Inventory</p>
                   <p className="text-sm font-medium text-slate-700">Freezer Bags</p>
                 </div>
                 <div className="flex items-center gap-4">
                    <button onClick={() => updateUser({stashCount: Math.max(0, (userData?.stashCount || 0) - 1)})} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center font-bold text-slate-400 hover:text-rose-500">-</button>
                    <span className="font-bold text-xl text-slate-800 w-6 text-center">{userData?.stashCount || 0}</span>
                    <button onClick={() => updateUser({stashCount: (userData?.stashCount || 0) + 1})} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center font-bold text-teal-600 hover:scale-110 transition-transform">+</button>
                 </div>
             </div>
            </div>
          </div>
        )}

        <div className="px-6 pb-4 flex justify-between items-end">
            <h2 className="text-xl font-heading font-bold text-slate-800">Activity Log</h2>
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

          {/* ADVANCED TRACKING (PREMIUM) */}
          <div className="pb-2 flex items-center justify-between pt-4 border-t border-slate-100">
             <h2 className="text-xl font-heading font-bold text-slate-800">Advanced Tracking</h2>
             {!isPremium && <Lock size={16} className="text-purple-400" />}
          </div>
          <div className="grid grid-cols-2 gap-3 mb-8">
                 {/* Pump */}
                 <button onClick={() => handlePremiumFeature('pump')} className="bg-teal-50 p-4 rounded-2xl flex flex-col items-center gap-2 border border-teal-100 shadow-sm hover:shadow-md transition-all">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-teal-600 shadow-sm"><Activity size={20}/></div>
                    <span className="text-xs font-bold text-teal-800">Pump Log</span>
                 </button>
                 {/* Bottle */}
                 <button onClick={() => handlePremiumFeature('bottle')} className="bg-blue-50 p-4 rounded-2xl flex flex-col items-center gap-2 border border-blue-100 shadow-sm hover:shadow-md transition-all">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-blue-600 shadow-sm"><Milk size={20}/></div>
                    <span className="text-xs font-bold text-blue-800">Bottle Feed</span>
                 </button>
                 {/* Solids */}
                 <button onClick={() => handlePremiumFeature('solids')} className="bg-orange-50 p-4 rounded-2xl flex flex-col items-center gap-2 border border-orange-100 shadow-sm hover:shadow-md transition-all">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-orange-600 shadow-sm"><Utensils size={20}/></div>
                    <span className="text-xs font-bold text-orange-800">Solids</span>
                 </button>
                 {/* Mood */}
                 <button onClick={() => handlePremiumFeature('mood')} className="bg-pink-50 p-4 rounded-2xl flex flex-col items-center gap-2 border border-pink-100 shadow-sm hover:shadow-md transition-all">
                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-pink-600 shadow-sm"><Smile size={20}/></div>
                    <span className="text-xs font-bold text-pink-800">Baby Mood</span>
                 </button>
            </div>
            
            {/* Tummy Time Widget */}
            <div className="mt-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-4 flex items-center justify-between shadow-sm border border-green-100" onClick={() => !isPremium && triggerUpgrade()}>
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-green-600 shadow-sm"><Timer size={20}/></div>
                   <div>
                      <span className="text-xs font-bold text-green-800 block uppercase tracking-wide">Tummy Time</span>
                      <span className="font-mono text-xl text-slate-700 font-bold">{formatTime(tummyTimer)}</span>
                   </div>
                </div>
                <button onClick={() => handlePremiumFeature('tummy')} className={`w-10 h-10 rounded-full flex items-center justify-center text-white shadow-md ${isTummyActive ? 'bg-green-600' : 'bg-green-400'}`}>
                   {isTummyActive ? <Pause size={18}/> : <Play size={18}/>}
                </button>
            </div>

          <div className="mt-8" id="tracker-history">
            <h3 className="font-heading font-bold text-lg text-slate-800 mb-4 px-2">History</h3>
            <div className="space-y-2">
              {visibleLogs.map(log => (
                <div key={log.id} className="flex justify-between items-center bg-white/60 backdrop-blur p-4 rounded-2xl border border-white/50 shadow-sm">
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      log.type === 'feed' ? 'bg-pink-100 text-pink-500' : 
                      log.type === 'sleep' ? 'bg-indigo-100 text-indigo-500' :
                      log.type === 'pump' ? 'bg-teal-100 text-teal-500' :
                      log.type === 'bottle' ? 'bg-blue-100 text-blue-500' :
                      log.type === 'solids' ? 'bg-orange-100 text-orange-500' :
                      log.type === 'mood' ? 'bg-pink-100 text-pink-500' :
                      log.type === 'tummy_time' ? 'bg-green-100 text-green-500' :
                      'bg-amber-100 text-amber-500'
                    }`}>
                      {log.type === 'feed' ? <Timer size={14} /> : 
                       log.type === 'sleep' ? <MoonStar size={14} /> :
                       log.type === 'pump' ? <Activity size={14} /> :
                       log.type === 'bottle' ? <Milk size={14} /> :
                       log.type === 'solids' ? <Utensils size={14} /> :
                       log.type === 'mood' ? <Smile size={14} /> :
                       log.type === 'tummy_time' ? <Timer size={14} /> :
                       <Baby size={14} />}
                    </div>
                    <div>
                      <p className="font-bold text-slate-700 capitalize text-sm">
                        {log.type === 'feed' ? `${log.side} side feed` : 
                         log.type === 'sleep' ? 'Sleep Session' :
                         log.type === 'pump' ? `${log.amount || (parseInt(log.leftAmount || 0) + parseInt(log.rightAmount || 0))}oz Pump` :
                         log.type === 'bottle' ? `${log.amount}oz ${log.subtype}` :
                         log.type === 'solids' ? `Solid: ${log.food}` :
                         log.type === 'mood' ? `Mood: ${log.value}` :
                         log.type === 'tummy_time' ? 'Tummy Time' :
                         `${log.subtype} diaper`}
                      </p>
                      <p className="text-[10px] text-slate-500 font-medium">{new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                  </div>
                  {log.duration && <span className="font-mono text-sm text-slate-500 font-bold">{formatTime(log.duration)}</span>}
                </div>
            ))}
            {!isPremium && logs.length > visibleLogs.length && (
                  <button onClick={triggerUpgrade} className="w-full py-4 text-purple-600 font-bold text-sm bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors flex items-center justify-center gap-2">
                      <Lock size={16} /> View Full History (Premium)
                  </button>
            )}
        </div>
        </div>
      </div>

      <TrackerModal isOpen={!!activeModal} onClose={() => setActiveModal(null)} type={activeModal} addLog={addLog} />
    </div>
  );
};
// ---------- HomeScreen ----------
const HomeScreen = ({ user, setTab, setShowBooking }) => {
  const latestPostThumb = APP_CONTENT?.images?.latestPostThumb || '/placeholder.jpg';
  const slideshowImages = APP_CONTENT?.images?.slideshow || [];
  const brandLogo = APP_CONTENT?.brand?.logo || '/placeholder-logo.png';
  const insuranceLink = APP_CONTENT?.links?.insurance || '#';

  return (
    <>
      <div className="pb-32 animate-in fade-in duration-700">
        <SlideshowHeader images={slideshowImages}>
          <div className="absolute top-0 left-0 w-full p-6 pt-12 flex justify-between items-start">
            <div className="bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-sm">
              <img src={brandLogo} className="w-8 h-8 object-contain" alt="logo" />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 w-full p-8 text-white">
            <h1 className="text-3xl font-heading font-bold mb-2 leading-tight drop-shadow-md">
              Welcome Back, {user?.displayName?.split(' ')[0] || 'Mama'}
            </h1>
            <p className="text-white/90 text-sm font-medium max-w-[280px] leading-relaxed mb-6">
              Your Breastfeeding Journey continues here.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setTab('track')}
                className="bg-white text-purple-600 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest shadow-xl hover:scale-105 transition-transform flex items-center gap-2"
              >
                <Timer size={14} /> Track
              </button>
              <button
                onClick={() => setShowBooking(true)}
                className="bg-purple-600/30 backdrop-blur border border-white/40 text-white px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-600/50 transition-colors flex items-center gap-2"
              >
                <Calendar size={14} /> Book
              </button>
            </div>
          </div>
        </SlideshowHeader>

        <div className="px-6 mt-8">
          <div className="flex justify-between items-end mb-6">
            <h3 className="font-heading font-bold text-2xl text-slate-800">For You</h3>
          </div>
          <div className="space-y-4">
            <TipsCarousel />
            <div
              onClick={() => setTab('learn')}
              className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-3xl p-6 relative overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-all"
            >
              <div className="relative z-10">
                <div className="bg-white/60 w-fit px-3 py-1 rounded-full text-[10px] font-bold text-purple-600 uppercase tracking-widest mb-3">
                  Latest Post
                </div>
                <h4 className="font-heading font-bold text-xl text-slate-800 mb-1">5 Tips for a Better Latch</h4>
                <p className="text-slate-600 text-sm">Read the full guide.</p>
              </div>
              <SafeImage
                src={latestPostThumb}
                className="absolute right-[-20px] bottom-[-20px] w-32 h-32 rounded-full object-cover opacity-50 group-hover:scale-110 transition-transform duration-700"
              />
            </div>
            <div
              onClick={() => window.open(insuranceLink, '_blank')}
              className="bg-gradient-to-r from-teal-50 to-teal-100 rounded-3xl p-6 relative overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-all flex justify-between items-center"
            >
              <div>
                <h4 className="font-heading font-bold text-xl text-teal-900 mb-1">Insurance Check</h4>
                <p className="text-teal-700 text-sm font-medium">Verify coverage instantly.</p>
              </div>
              <div className="w-12 h-12 bg-white/60 rounded-full flex items-center justify-center shadow-sm">
                <ShieldCheck className="text-teal-600" size={24} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

// ---------- BookScreen ----------
const BookScreen = () => {
  const consults = (APP_CONTENT?.services || []).filter(s => s?.type === 'consult');
  const classes = (APP_CONTENT?.services || []).filter(s => s?.type === 'class');
  const servicesHeader = APP_CONTENT?.images?.servicesHeader || '/placeholder.jpg';

  return (
    <div className="pb-32 animate-in fade-in duration-700">
      <SectionHero image={servicesHeader} title="Services" subtitle="Compassionate Breastfeeding Care for you & baby." />
      <div className="px-6 space-y-6 mt-6">
        {consults.length > 0 && (
          <div>
            <h3 className="font-bold text-purple-600 uppercase tracking-wide text-sm mb-4">Consultations</h3>
            <div className="space-y-4">
              {consults.map(s => (
                <div
                  key={s.id}
                  className="group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-lg border border-slate-100 hover:shadow-2xl transition-all hover:-translate-y-1"
                >
                  <div className="h-40 relative overflow-hidden">
                    <SafeImage
                      src={s.img || '/placeholder.jpg'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                    />
                    <div className="absolute top-4 right-4">
                      <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm">
                        {s.price || ''}
                      </span>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-heading font-bold text-slate-800 mb-2">{s.title || ''}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed mb-6">{s.desc || ''}</p>
                    {s.link && (
                      <button
                        onClick={() => window.open(s.link, '_blank')}
                        className="w-full bg-purple-50 text-purple-700 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-purple-100 transition-colors flex items-center justify-center gap-2"
                      >
                        View Details <ExternalLink size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ---------- LibraryScreen ----------
const LibraryScreen = ({ user, userData, triggerUpgrade, setViewingPost, toggleSavedPost, savedPosts }) => {
  const isPremium = userData?.tier === 'premium';
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const classes = (APP_CONTENT?.services || []).filter(s => s?.type === 'class');
  const resourcesHeader = APP_CONTENT?.images?.resourcesHeader || '/placeholder.jpg';
  const wpApiUrl = APP_CONTENT?.settings?.wpApiUrl || null;

  useEffect(() => {
    const fetchPosts = async () => {
      if (!wpApiUrl) {
        setPosts(APP_CONTENT?.wpPosts || []);
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(wpApiUrl);
        const data = await res.json();
        const loadedPosts = data.map(post => ({
          id: post.id,
          title: post.title?.rendered || '',
          excerpt: (post.excerpt?.rendered || '').replace(/<[^>]+>/g, '').substring(0, 100) + '...',
          content: post.content?.rendered || '',
          image: post._embedded?.['wp:featuredmedia']?.[0]?.source_url || APP_CONTENT?.images?.library || '/placeholder.jpg',
          link: post.link || '#',
          locked: Array.isArray(post.acf?.content_tier)
            ? post.acf.content_tier.some(item =>
                typeof item === 'string'
                  ? item.toLowerCase().includes('premium')
                  : (item.value?.toLowerCase().includes('premium') || item.label?.toLowerCase().includes('premium'))
              )
            : (post.acf?.content_tier || '').toLowerCase().includes('premium')
        }));
        setPosts(loadedPosts);
      } catch (e) {
        console.error('WP Fetch Error', e);
        setPosts(APP_CONTENT?.wpPosts || []);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, [wpApiUrl]);

  return (
    <div className="pb-32 animate-in fade-in duration-700">
      <SectionHero image={resourcesHeader} title="Resources" subtitle="Expert advice from the blog." />

      {/* Virtual Classes Section */}
      {classes.length > 0 && (
        <div className="px-6 mt-8">
          <h3 className="font-heading font-bold text-lg text-slate-800 mb-3">Virtual Classes</h3>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-6 px-6">
            {classes.map(c => (
              <div
                key={c.id}
                onClick={() => c.link && window.open(c.link, '_blank')}
                className="min-w-[200px] h-[140px] bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden relative group cursor-pointer"
              >
                <SafeImage
                  src={c.img || '/placeholder.jpg'}
                  className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-3">
                  <span className="text-white text-[10px] font-bold uppercase tracking-wider mb-1 bg-white/20 backdrop-blur w-fit px-2 rounded-full">
                    Virtual
                  </span>
                  <h4 className="text-white font-bold text-xs leading-tight">{c.title?.replace('Class: ', '') || ''}</h4>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};  
      
      {/* Upcoming Classes Section */}
      <div className="px-6 mt-8">
         <h3 className="font-heading font-bold text-lg text-slate-800 mb-3">Virtual Classes</h3>
         <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-6 px-6">
            {classes.map(c => (
              <div key={c.id} onClick={() => window.open(c.link, '_blank')} className="min-w-[200px] h-[140px] bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden relative group cursor-pointer">
                 <SafeImage src={c.img} className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700" />
                 <div className="absolute inset-0 bg-black/40 flex flex-col justify-end p-3">
                   <span className="text-white text-[10px] font-bold uppercase tracking-wider mb-1 bg-white/20 backdrop-blur w-fit px-2 rounded-full">Virtual</span>
                   <h4 className="text-white font-bold text-xs leading-tight">{c.title.replace('Class: ', '')}</h4>
                 </div>
              </div>
            ))}
         </div>
      </div>
      
      {/* Educational Blogs - UPDATED LOGIC */}
      <div className="px-6 mt-8">
        <div className="flex justify-between items-end mb-2">
            <h3 className="font-heading font-bold text-lg text-slate-800">Educational Blogs</h3>
             {/* Removed filter buttons */}
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-6 px-6">
            {posts.map((post) => {
              const isLockedForUser = post.locked && !isPremium;
              
              return (
                <div key={post.id} className="min-w-[280px] bg-white rounded-3xl p-4 shadow-md border border-slate-50 flex flex-col gap-4 cursor-pointer hover:shadow-xl transition-shadow group relative">
                    <div className="w-full h-32 rounded-2xl overflow-hidden shrink-0 relative">
                      {/* Blur Effect if Locked */}
                      <SafeImage src={post.image} className={`w-full h-full object-cover transition-all duration-500 ${isLockedForUser ? 'blur-[3px] scale-105' : ''}`} />
                      
                      {/* Lock Overlay */}
                      {isLockedForUser && (
                         <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[1px]">
                             <div className="bg-white/90 p-3 rounded-full shadow-lg">
                                 <Lock size={20} className="text-slate-400" />
                             </div>
                         </div>
                      )}

                      {/* Premium Badge - Always show if premium content */}
                      {post.locked && (
                        <div className="absolute top-2 left-2 bg-gradient-to-r from-amber-100 to-yellow-200 text-yellow-800 text-[10px] font-bold px-2 py-1 rounded-full shadow-sm flex items-center gap-1 border border-yellow-300 z-10">
                            <Star size={8} fill="currentColor" /> Premium
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1" onClick={() => {
                      if (isLockedForUser) triggerUpgrade();
                      else setViewingPost(post);
                    }}>
                      <h4 className="font-heading font-bold text-slate-800 leading-tight mb-2 line-clamp-2">{post.title}</h4>
                      <div className="flex justify-between items-center mt-2">
                          <span className="text-[10px] font-bold text-pink-500 uppercase tracking-wider flex items-center gap-1">Read <ArrowRight size={10} /></span>
                      </div>
                    </div>
                    
                    <button 
                      onClick={(e) => {
                          e.stopPropagation();
                          toggleSavedPost(post.id);
                      }}
                      className={`absolute top-2 right-2 p-2 rounded-full bg-white/80 backdrop-blur shadow-sm transition-colors ${savedPosts.includes(post.id) ? 'text-red-500' : 'text-slate-300 hover:text-red-400'}`}
                    >
                      <Heart size={16} fill={savedPosts.includes(post.id) ? "currentColor" : "none"} />
                    </button>
                </div>
              );
            })}
        </div>
      </div>

      {/* Ask Dee Section */}
      <div className="px-6 mt-8">
        <div className="relative bg-gradient-to-r from-purple-200/90 via-purple-100/60 to-transparent rounded-3xl overflow-hidden shadow-xl shadow-purple-100/50">
          <div className="absolute inset-0">
             <SafeImage src={APP_CONTENT.images.askDeeHeader} className="w-full h-full object-cover opacity-60" />
             <div className="absolute inset-0 bg-gradient-to-r from-purple-100/90 via-purple-50/70 to-transparent"></div>
          </div>
          <div className="relative z-10 p-8 text-slate-800 max-w-xs">
            <div className="flex items-center gap-2 mb-2">
              <MessageCircle size={18} className="text-purple-600" />
              <h3 className="font-heading font-bold text-2xl text-purple-800">Ask Dee</h3>
            </div>
            <p className="text-sm text-purple-900/90 mb-6 leading-relaxed font-medium">
              Have a quick question or need personalized advice? Reach out directly through the secure portal.
            </p>
            <div className="flex items-center gap-4">
               <button onClick={() => window.open(APP_CONTENT.links.securePortal, '_blank')} className="bg-white text-purple-800 font-bold py-3 px-6 rounded-xl text-xs uppercase tracking-widest shadow-lg hover:bg-purple-50 transition-colors">Go to Secure Portal</button>
               <MessageCircle className="text-purple-600 animate-pulse" size={24} />
            </div>
          </div>
        </div>
      </div>
      
      <div className="px-6 mt-8">
         <div onClick={() => window.open(APP_CONTENT.links.facebookGroup, '_blank')} className="relative h-24 rounded-2xl overflow-hidden shadow-md cursor-pointer group bg-gradient-to-r from-pink-200 to-rose-200">
            <SafeImage src={APP_CONTENT.images.facebookBg} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-40 mix-blend-overlay" />
            <div className="absolute inset-0 flex items-center justify-center gap-3">
               <Facebook className="text-purple-900 fill-purple-900" />
               <span className="text-purple-900 font-bold text-sm tracking-wide">Join Breastfeeding Support Group</span>
            </div>
         </div>
      </div>
      
      {/* FAQ Section - Moved to Bottom */}
      <div className="px-6 mt-12 mb-8">
        <div className="flex items-center gap-2 mb-4"><HelpCircle size={18} className="text-teal-600" /><h3 className="font-heading font-bold text-lg text-slate-800">Frequently Asked Questions</h3></div>
        <FAQAccordion />
      </div>

       {/* PDF Resource Section (NEW) */}
       <div className="px-6 mt-8 mb-8">
        <h3 className="font-heading font-bold text-lg text-slate-800 mb-3">Guides & Checklists</h3>
        <div 
          onClick={() => {
            if (isPremium) {
              window.open(APP_CONTENT.links.milkStoragePdf, '_blank');
            } else {
              triggerUpgrade();
            }
          }}
          className="bg-white p-4 rounded-3xl shadow-md border border-purple-100 flex items-center gap-4 cursor-pointer hover:shadow-lg transition-all"
        >
          <div className="bg-purple-100 w-12 h-12 rounded-full flex items-center justify-center text-purple-600">
            <FileText size={20} />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-slate-800 text-sm">Milk Storage Cheat Sheet</h4>
            <p className="text-xs text-slate-500">Essential guidelines for breastmilk storage.</p>
          </div>
          <div className="text-purple-400">
             {isPremium ? <Download size={20} /> : <Lock size={20} />}
          </div>
        </div>
      </div>

    </div>
  );
};

const ProfileScreen = ({ user, userData, logout, triggerUpgrade, updateUser, setTab, savedPosts, setViewingPost, logs }) => {
  const fileInputRef = useRef(null);
  const isPremium = userData?.tier === 'premium';
  
  // Local state for smooth slider
  const [progress, setProgress] = useState(userData?.journeyProgress || 0);

  const [weightInput, setWeightInput] = useState('');

  // Debounced save for slider
  useEffect(() => {
    if (!userData) return;
    const timer = setTimeout(() => {
        // Only update if value actually changed and data is loaded
        if (progress !== userData.journeyProgress) {
            updateUser({ journeyProgress: progress });
        }
    }, 1000);
    return () => clearTimeout(timer);
  }, [progress, userData]); // Added userData to deps

  // Handle journal entry
  const { entries, addEntry } = useJournalData(user?.uid);
  const [showJournal, setShowJournal] = useState(false);

  const [fullSavedPosts, setFullSavedPosts] = useState([]);
  
  useEffect(() => {
    const loadSaved = async () => {
       if (savedPosts.length === 0) { setFullSavedPosts([]); return; }
       try {
         const res = await fetch(APP_CONTENT.settings.wpApiUrl);
         const data = await res.json();
         const allPosts = data.map(post => ({
          id: post.id,
          title: post.title.rendered,
          image: post._embedded?.['wp:featuredmedia']?.[0]?.source_url || APP_CONTENT.images.library,
          content: post.content.rendered
         }));
         setFullSavedPosts(allPosts.filter(p => savedPosts.includes(p.id)));
       } catch (e) { console.error(e); }
    };
    loadSaved();
  }, [savedPosts]);

  const summary = useMemo(() => {
    const last30 = logs.filter(l => new Date(l.timestamp) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    const totalFeedSecs = last30.filter(l => l.type === 'feed').reduce((acc, curr) => acc + (curr.duration || 0), 0);
    return {
      feeds: last30.filter(l => l.type === 'feed').length,
      feedHours: (totalFeedSecs / 3600).toFixed(1),
      sleep: last30.filter(l => l.type === 'sleep').reduce((acc, curr) => acc + (curr.duration || 0)/3600, 0).toFixed(1), 
      diapers: last30.filter(l => l.type === 'diaper').length
    };
  }, [logs]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => updateUser({ avatar: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleProgressUpdate = (val) => {
    // Optimistic update for UI smoothness
    setProgress(Number(val));
  };
  
  const handleGrowthLog = () => {
    if (!weightInput) return;
    const newGrowth = [{date: new Date().toLocaleDateString(), weight: weightInput}, ...(userData?.growth || [])];
    updateUser({growth: newGrowth});
    setWeightInput('');
  };

  const backgrounds = {
    default: "bg-[#FDFCFE]",
    purple: "bg-gradient-to-br from-purple-100 to-indigo-100",
    pink: "bg-gradient-to-br from-pink-100 to-rose-100",
    teal: "bg-gradient-to-br from-teal-100 to-emerald-100",
    sunset: "bg-gradient-to-br from-orange-100 to-pink-100",
  };

  // Prevent crash if user data is missing (this stops the white screen!)
  if (!user || !userData) return <div className="min-h-screen flex items-center justify-center text-purple-400 font-bold">Loading Profile Data...</div>; 

  return (
    <div className="pb-32 animate-in fade-in duration-700 min-h-screen">
      <SlideshowHeader images={APP_CONTENT.images.slideshow} height="h-[280px]">
        <div className="absolute top-6 left-6"><img src={APP_CONTENT.brand.logo} className="w-8 h-8 object-contain" alt="logo" /></div>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-8 text-white">
           {/* Smaller Avatar without Upload */}
           <div className="relative w-16 h-16 mb-3 shadow-2xl">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-200 to-pink-200 p-1 shadow-xl overflow-hidden">
                <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-2xl font-heading font-bold text-purple-600 shadow-inner">
                  {user?.displayName ? user.displayName.charAt(0).toUpperCase() : "M"}
                </div>
              </div>
           </div>
           <h2 className="text-2xl font-heading font-bold">{user?.displayName || 'Mama'}</h2>
           <p className="text-xs text-white/90 font-medium mb-1">{user?.email}</p>
           <span className="mt-1 px-3 py-0.5 bg-white/20 backdrop-blur border border-white/30 rounded-full text-[10px] font-bold uppercase tracking-widest">{isPremium ? 'Premium Account' : 'Free Account'}</span>
        </div>
      </SlideshowHeader>

      <div className="px-6 mt-6 space-y-6">

        {/* UPGRADE PROMPT (Only shows for free users) */}
        {!isPremium && (
          <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-3xl p-6 shadow-md border border-purple-50 flex flex-col items-center text-center relative overflow-hidden">
             <div className="absolute -top-4 -right-4 text-purple-200/50"><Star size={100} /></div>
             <Star className="text-purple-500 fill-purple-500 w-10 h-10 mb-2 relative z-10" />
             <h3 className="font-heading font-bold text-xl text-slate-800 relative z-10">Unlock Premium</h3>
             <ul className="text-xs text-slate-600 mb-4 relative z-10 text-left space-y-1">
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-purple-600"/> Unlimited Tracking History</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-purple-600"/> Full Freezer Stash Management</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-purple-600"/> Exclusive Downloadable Guides & Checklists</li>
                <li className="flex items-center gap-2"><CheckCircle2 size={12} className="text-purple-600"/> Premium Resources & Blogs</li>
             </ul>
             <button onClick={triggerUpgrade} className="w-full bg-purple-600 text-white font-bold py-3 rounded-xl uppercase tracking-widest text-xs shadow-lg hover:bg-purple-700 transition-colors relative z-10">
               Upgrade Now
             </button>
           </div>
        )}

        {/* PREMIUM GROWTH CHARTS */}
        {isPremium && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50">
             <div className="flex items-center gap-2 mb-4">
               <Activity className="text-teal-500" size={20} />
               <h3 className="font-heading font-bold text-lg text-slate-800">Growth Tracker</h3>
             </div>
             <div className="flex gap-2 mb-4">
                <input 
                  type="number" 
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  placeholder="Weight (lbs)" 
                  className="flex-1 bg-slate-50 p-3 rounded-xl text-sm outline-none focus:ring-2 ring-teal-200" 
                />
                <button onClick={handleGrowthLog} className="bg-teal-500 text-white px-5 rounded-xl font-bold text-xs uppercase shadow-md hover:bg-teal-600">Log</button>
             </div>
             {userData?.growth?.length > 0 && (
               <div className="space-y-2">
                 {userData.growth.slice(0,3).map((g, i) => (
                   <div key={i} className="flex justify-between items-center text-sm p-3 bg-slate-50 rounded-xl">
                     <span className="text-slate-500 font-medium">{g.date}</span>
                     <span className="font-bold text-slate-700">{g.weight} lbs</span>
                   </div>
                 ))}
                 <p className="text-[10px] text-center text-slate-400 mt-3 font-medium">Plots along WHO percentiles automatically synced.</p>
               </div>
             )}
             {(!userData?.growth || userData.growth.length === 0) && (
               <p className="text-xs text-center text-slate-400 italic">Enter weight to track against WHO standards.</p>
             )}
          </div>
        )}
        
        {/* PREMIUM STASH INVENTORY */}
        {isPremium && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50">
             <div className="flex items-center gap-2 mb-4">
               <Snowflake className="text-teal-500" size={20} />
               <h3 className="font-heading font-bold text-lg text-slate-800">Stash Inventory</h3>
             </div>
             <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl">
                 <span className="text-sm font-medium text-slate-600">Total Freezer Bags</span>
                 <div className="flex items-center gap-4">
                    <button onClick={() => updateUser({stashCount: Math.max(0, (userData?.stashCount || 0) - 1)})} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center font-bold text-slate-400 hover:text-rose-500">-</button>
                    <span className="font-bold text-xl text-slate-800 w-6 text-center">{userData?.stashCount || 0}</span>
                    <button onClick={() => updateUser({stashCount: (userData?.stashCount || 0) + 1})} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center font-bold text-teal-600 hover:scale-110 transition-transform">+</button>
                 </div>
             </div>
          </div>
        )}

        {/* QUICK ACTIONS */}
        <div>
          <h3 className="font-heading font-bold text-lg text-slate-800 mb-3">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-4">
            <button onClick={() => { setTab('track'); setTimeout(() => { document.getElementById('tracker-history')?.scrollIntoView({behavior: 'smooth'}) }, 100); }} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-50 flex flex-col items-center justify-center gap-2 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 mb-1"><History size={20} /></div>
              <span className="text-xs font-bold text-slate-700">Tracker History</span>
            </button>
            <button onClick={() => window.open(APP_CONTENT.links.facebookGroup, '_blank')} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-50 flex flex-col items-center justify-center gap-2 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-full bg-pink-50 flex items-center justify-center text-pink-500 mb-1"><Facebook size={20} /></div>
              <span className="text-xs font-bold text-slate-700">Community</span>
            </button>
          </div>
        </div>

        {/* Summary Report */}
        {logs.length > 0 && (
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-50">
            <h3 className="font-heading font-bold text-lg text-slate-800 mb-4">Last 30 Days</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold text-purple-600">{summary.feeds}</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">Feeds</p>
              </div>
              <div className="border-x border-slate-100">
                <p className="text-2xl font-bold text-indigo-500">{summary.sleep}h</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">Sleep</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-teal-500">{summary.diapers}</p>
                <p className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">Diapers</p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center text-sm">
              <span className="text-slate-500 font-medium">Total Nursing Time</span>
              <span className="font-bold text-slate-800">{summary.feedHours} hours</span>
            </div>
          </div>
        )}

        {/* Saved Posts */}
        {fullSavedPosts.length > 0 && (
          <div>
            <h3 className="font-heading font-bold text-lg text-slate-800 mb-3">Saved Resources</h3>
            <div className="space-y-3">
              {fullSavedPosts.map(post => (
                <div key={post.id} onClick={() => setViewingPost(post)} className="bg-white p-3 rounded-2xl border border-slate-50 shadow-sm flex items-center gap-4 cursor-pointer hover:shadow-md transition-shadow">
                  <div className="w-14 h-14 rounded-xl overflow-hidden shrink-0"><img src={post.image} className="w-full h-full object-cover" /></div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-700 text-sm line-clamp-2 leading-tight mb-1">{post.title}</h4>
                    <span className="text-[10px] text-purple-500 font-bold uppercase tracking-wider">Read Now</span>
                  </div>
                  <ChevronRight className="text-slate-300 mr-2" size={16} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* External Links */}
        <div>
           <h3 className="font-heading font-bold text-lg text-slate-800 mb-3">Support</h3>
           <div className="space-y-3">
             <button onClick={() => window.open(APP_CONTENT.links.booking, '_blank')} className="w-full bg-white border border-slate-50 shadow-sm p-4 rounded-2xl flex justify-between items-center hover:shadow-md transition-shadow">
               <div className="flex items-center gap-3">
                 <Calendar className="text-teal-600" size={20} />
                 <span className="font-bold text-slate-700 text-sm">My Bookings</span>
               </div>
               <ExternalLink className="text-slate-400" size={16} />
             </button>
             <button onClick={() => window.open(APP_CONTENT.links.website, '_blank')} className="w-full bg-white border border-slate-50 shadow-sm p-4 rounded-2xl flex justify-between items-center hover:shadow-md transition-shadow">
               <div className="flex items-center gap-3">
                 <Globe className="text-teal-600" size={20} />
                 <span className="font-bold text-slate-700 text-sm">Visit Website</span>
               </div>
               <ExternalLink className="text-slate-400" size={16} />
             </button>
             <button onClick={() => window.open(APP_CONTENT.links.insurance, '_blank')} className="w-full bg-white border border-slate-50 shadow-sm p-4 rounded-2xl flex justify-between items-center hover:shadow-md transition-shadow">
               <div className="flex items-center gap-3">
                 <ShieldCheck className="text-teal-600" size={20} />
                 <span className="font-bold text-slate-700 text-sm">Check Insurance</span>
               </div>
               <ExternalLink className="text-slate-400" size={16} />
             </button>
           </div>
        </div>

        {/* Theme Picker */}
        <div className="bg-white/80 backdrop-blur rounded-3xl p-5 border border-slate-50 shadow-sm mt-4">
          <div className="flex items-center gap-2 mb-4 text-slate-700 font-bold text-sm">
            <Palette size={16} className="text-purple-500" /> App Theme
          </div>
          <div className="flex gap-4 justify-between">
            {Object.keys(backgrounds).map((bgKey) => (
              <button 
                key={bgKey} 
                onClick={() => updateUser({ bgTheme: bgKey })} 
                className={`w-10 h-10 rounded-full border-2 shadow-sm transition-transform ${backgrounds[bgKey]} ${userData?.bgTheme === bgKey ? 'border-purple-500 scale-110 shadow-md ring-2 ring-purple-200 ring-offset-2' : 'border-slate-200 hover:scale-105'}`} 
              />
            ))}
          </div>
        </div>

        <button onClick={logout} className="w-full py-4 text-rose-400 font-bold text-xs uppercase tracking-widest hover:bg-rose-50 rounded-2xl transition-colors flex items-center justify-center gap-2">
          <LogOut size={16} /> Sign Out
        </button>
      </div>

      <JournalModal isOpen={showJournal} onClose={() => setShowJournal(false)} addEntry={addEntry} />
      <BackToTop />
    </div>
  );
};

// --- MAIN APP ---
export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [showBooking, setShowBooking] = useState(false);
  const [viewingPost, setViewingPost] = useState(null);
  const { user, userData, loading, login, signup, logout, redeemCode, updateUser, toggleSavedPost } = useAuth();
  const { logs } = useTrackerData(user?.uid);

  const currentTheme = userData?.bgTheme && THEMES[userData.bgTheme] ? THEMES[userData.bgTheme] : THEMES.default;

  // Filter saved posts for Profile
  const savedPosts = useMemo(() => {
    if (!userData?.savedPosts) return [];
    return userData.savedPosts; 
  }, [userData]);

  if (loading) return <div className="min-h-screen bg-purple-50 flex items-center justify-center"><div className="w-12 h-12 border-4 border-purple-200 border-t-purple-500 rounded-full animate-spin"/></div>;

  if (!user) return <AuthScreen onLogin={login} onSignup={signup} />;

  return (
    <div className={`min-h-screen font-sans text-slate-900 relative transition-colors duration-500 ${currentTheme.bg}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=Montserrat:wght@400;500;700;800&display=swap');
        .font-heading { font-family: 'Playfair Display', serif; }
        .font-sans { font-family: 'Montserrat', sans-serif; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      {/* SUBTLE WATERMARK BACKGROUND */}
      <div className={`fixed inset-0 pointer-events-none z-0 opacity-[0.05] mix-blend-multiply`} 
           style={{ backgroundImage: `url(${APP_CONTENT.brand.logo})`, backgroundRepeat: 'no-repeat', backgroundPosition: 'center', backgroundSize: '80%', filter: currentTheme.filter }} 
      />

      <main className="max-w-md mx-auto min-h-screen relative shadow-2xl bg-white/50 backdrop-blur-sm border-x border-slate-100">
        {activeTab === 'home' && <HomeScreen user={user} setTab={setActiveTab} setShowBooking={setShowBooking} />}
        {activeTab === 'track' && <TrackerScreen user={user} userData={userData} updateUser={updateUser} triggerUpgrade={() => setShowUpgrade(true)} />}
        {activeTab === 'book' && <BookScreen />}
        {activeTab === 'learn' && <LibraryScreen user={user} userData={userData} triggerUpgrade={() => setShowUpgrade(true)} setViewingPost={setViewingPost} toggleSavedPost={toggleSavedPost} savedPosts={savedPosts} />}
        
        {/* FIX: PASSING USERDATA PROPERLY */}
        {activeTab === 'profile' && <ProfileScreen user={user} userData={userData} logout={logout} triggerUpgrade={() => setShowUpgrade(true)} updateUser={updateUser} setTab={setActiveTab} savedPosts={savedPosts} setViewingPost={setViewingPost} logs={logs} />}
        
        <NavBar activeTab={activeTab} setTab={setActiveTab} />
        
        {/* MODALS */}
        <UpgradeModal isOpen={showUpgrade} onClose={() => setShowUpgrade(false)} onRedeem={redeemCode} userEmail={user?.email} />
        <BookingModal isOpen={showBooking} onClose={() => setShowBooking(false)} />
        <PostModal post={viewingPost} onClose={() => setViewingPost(null)} />
      </main>
    </div>
  );
}
