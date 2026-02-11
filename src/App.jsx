import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Home, Calendar, BookOpen, User, Lock, ChevronRight, Star, Heart, 
  Phone, MapPin, Video, Timer, Baby, Droplets, Play, Pause, 
  CheckCircle2, LogOut, ExternalLink, Image as ImageIcon, History,
  Sparkles, ShieldCheck, Zap, ArrowRight, Mail, Key, X, Check, Camera, Palette,
  Sun, Moon, Cloud, Flower2, MoonStar, Milk, Eye, EyeOff, Globe, MessageCircle, HelpCircle, ChevronDown, ChevronUp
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
    // SPECIFIC PAGES
    consultsPage: "https://lactationlotus.com/lactation-consultations/",
    classesPage: "https://lactationlotus.com/breastfeeding-classes/",
    insurance: "https://mytln.care/register?practiceId=0018V00002Nr2PX",
    website: "https://lactationlotus.com",
    securePortal: "https://lotuslactation.intakeq.com/portal"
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
    servicesHeader: "https://lactationlotus.com/wp-content/uploads/2026/02/Lotus-lactation-services-image-1.png", 
    resourcesHeader: "https://lactationlotus.com/wp-content/uploads/2025/09/DSC_2242-scaled.jpg",
    askDeeHeader: "https://lactationlotus.com/wp-content/uploads/2026/02/Dee-Miller-IBCLC-image-1.png",
  },
  wpPosts: [], // Will be populated by API
  services: [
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
    {
      id: "class-birth-prep",
      title: "Class: Birth & Breastfeeding Basics",
      price: "Register",
      desc: "Virtual Private Class. Prepare for the big day.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/lotus-image-4.png",
      link: "https://lactationlotus.com/preparing-for-birthing-breastfeeding-class/",
      type: "class"
    },
    {
      id: "class-prenatal",
      title: "Class: Virtual Prenatal Breastfeeding",
      price: "Register",
      desc: "Learn the fundamentals before baby arrives.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/omurden-cengiz-G2iJF_aUws-unsplash-scaled.jpg",
      link: "https://lactationlotus.com/virtual-prenatal-breastfeeding-class/",
      type: "class"
    },
    {
      id: "class-newborn",
      title: "Class: Newborn & Postpartum Care",
      price: "Register",
      desc: "What to expect in the 4th trimester.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/pexels-mart-production-7491724-scaled.jpg",
      link: "https://lactationlotus.com/newborn-and-postpartum-care-breastfeeding-class/",
      type: "class"
    },
    {
      id: "class-work",
      title: "Class: Back-To-Work Planning",
      price: "Register",
      desc: "Pumping, storing, and maintaining supply.",
      img: "https://lactationlotus.com/wp-content/uploads/2026/02/pexels-helenalopes-7943124-scaled.jpg",
      link: "https://lactationlotus.com/back-to-work-breastfeeding-class-2/",
      type: "class"
    }
  ],
  faqs: [
    {
        q: "What is an IBCLC?",
        a: "IBCLC’s (International Board Certified Lactation Consultants) are certified healthcare professionals trained in the clinical management of breastfeeding. Lotus Lactation provides mothers and healthcare professionals with evidence-based education on breastfeeding and lactation. I’ll help you reach your personal lactation goal, and assist you with issues including low milk supply and pain as a response to pumping."
    },
    {
        q: "My Breastfeeding issues seem unsolvable, how can you help?",
        a: "Dee Miller of Lotus Lactation has been assisting mothers and babies with breastfeeding for years. She's seen many complicated issues and have helped many families overcome them. Dee has experience in multi-faceted breastfeeding matters. However, if we're unable to help you, we'll be able to steer you in the right direction for further specialty care if we think it is appropriate."
    },
    {
        q: "Do You Accept Insurance?",
        a: "Under the Affordable Care Act, many insurance companies are required to cover preventative lactation services without any additional costs or copays. All of the visits are eligible through your insurance and/or through your health savings account or flexible spending account. At this time, I am not an in-network provider with any insurance company. However, I do work with The Lactation Network for coverage of some insurance plans. Click here to see if you qualify. If your insurance does not participate with The Lactation Network, at the end of our visit I will provide you with a superbill to make getting reimbursed from your insurance as easy as possible! Please contact me if you have any additional questions about insurance coverage or a superbill."
    },
    {
        q: "I already had help with lactation from someone else or in the hospital, how can you help me?",
        a: "If you are still struggling after getting some lactation advice or assistance, please know that not all lactation consultants are created equal. It is very important that you feel comfortable with the person that is supporting your breastfeeding journey; that they understand your goals and together you arrive at solutions that are both realistic and beneficial. Starting out, breastfeeding can be a very intimate and overwhelming experience. It is important you find someone you can absolutely trust."
    },
    {
        q: "Will You Wear a Mask at our Visit?",
        a: "I absolutely will be wearing a mask at our in-home visit. I take the healthcare of my clients and their families very seriously. I have been fully vaccinated. All of my equipment and anything brought into your home will be completely sanitized from any previous visits to other homes. I practice universal precautions and wear gloves while touching you and your baby. If you have any concerns about Covid, please contact me prior to our meeting."
    },
    {
        q: "What areas do you serve in Florida?",
        a: "Lotus Lactation with Dee primarily offers In-Home Lactation Consultations in Pensacola Florida, Gulf Breeze, Milton, Pace, Ferry Pass, Brent, Cantonment, Ensley, Avalon, Bellview, Navarre, Perdido Key, Bagdad, and the Pensacola Navy Base. If you’re looking for a Lactation Consultant and don’t live in these areas, I can visit you in Destin FL, Fort Walton Beach, Orange Beach, Gulf Shores, and Foley Alabama for a small fee. If you aren’t sure if you are too far out, please contact me and we can discuss it. You can even sign up for a Virtual Lactation Consultation!"
    },
    {
        q: "Can I text you if I have questions?",
        a: "Of course! I will answer all questions about booking a visit via text. After you have signed a waiver acknowledging that texting is not a HIPAA compliant way of communicating, we can text each other. If you feel more at ease using a HIPAA compliant manner to communicate, you can email me instead. I don’t mind answering a quick or simple question by text, but if it has been a while since our last visit or you have are having a brand new issue that we have never had a consult about, I will need you to book a follow-up visit so that we can give your issue the complete and full attention that it needs."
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
              const defaultData = { 
                tier: 'free', 
                bgTheme: 'default', 
                name: currentUser.displayName || 'Mama',
                savedPosts: [],
                journeyProgress: 0
              };
              await setDoc(userRef, defaultData);
              setUserData(defaultData);
            }
          } catch (dbErr) {
            console.warn("Using default profile due to DB access:", dbErr);
            setUserData({ tier: 'free', bgTheme: 'default', name: currentUser.displayName || 'Mama', savedPosts: [], journeyProgress: 0 });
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
    await setDoc(userRef, { tier: 'free', bgTheme: 'default', name: name, savedPosts: [], journeyProgress: 0 });
  };

  const logout = async () => {
    await signOut(auth);
  };

  const updateUser = async (updates) => {
    if (!user) return;
    const userRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main');
    await updateDoc(userRef, updates);
  };

  const toggleSavedPost = async (postId) => {
    if (!userData) return;
    const currentSaved = userData.savedPosts || [];
    const isSaved = currentSaved.includes(postId);
    const newSaved = isSaved 
      ? currentSaved.filter(id => id !== postId)
      : [...currentSaved, postId];
    await updateUser({ savedPosts: newSaved });
  };

  const redeemCode = async (code) => {
    if (code.trim().toUpperCase() === APP_CONTENT.settings.accessCode.toUpperCase()) {
      await updateUser({ tier: 'premium' });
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
    <div className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pb-safe bg-white border-t border-purple-50 pt-2 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
      <div className="w-full max-w-md flex justify-between px-6">
        {tabs.map(t => (
          <button 
            key={t.id} 
            onClick={() => setTab(t.id)}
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

const FAQAccordion = () => {
    const [openIndex, setOpenIndex] = useState(null);
    return (
        <div className="space-y-4">
            {APP_CONTENT.faqs.map((faq, index) => (
                <div key={index} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                    <button 
                        onClick={() => setOpenIndex(openIndex === index ? null : index)}
                        className="w-full flex justify-between items-center text-left"
                    >
                        <span className="font-bold text-slate-800 text-sm pr-4">{faq.q}</span>
                        {openIndex === index ? <ChevronUp size={16} className="text-purple-600 shrink-0" /> : <ChevronDown size={16} className="text-slate-400 shrink-0" />}
                    </button>
                    {openIndex === index && (
                        <div className="mt-3 pt-3 border-t border-slate-50 text-xs text-slate-600 leading-relaxed animate-in fade-in slide-in-from-top-1">
                            {faq.a}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};


// --- MODALS ---

const PostModal = ({ post, onClose }) => {
  if (!post) return null;
  return (
    <div className="fixed inset-0 z-[60] bg-white animate-in slide-in-from-bottom duration-300 flex flex-col">
      <div className="relative h-64 shrink-0">
        <SafeImage src={post.image} className="w-full h-full object-cover" />
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 bg-black/30 backdrop-blur text-white p-2 rounded-full hover:bg-black/50"
        >
          <X size={24} />
        </button>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
        <div className="absolute bottom-6 left-6 right-6">
          <h2 className="text-2xl font-bold text-white font-heading leading-tight">{post.title}</h2>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-6 pb-32 bg-white">
        {/* Prose Styling for WP Content */}
        <div 
          className="prose prose-purple prose-sm max-w-none text-slate-600 prose-img:rounded-3xl prose-img:shadow-md prose-headings:font-heading prose-headings:text-slate-800"
          dangerouslySetInnerHTML={{ __html: post.content }} 
        />
        
        {/* CTA at Bottom */}
        <div className="mt-12 bg-purple-50 p-6 rounded-3xl border border-purple-100 text-center">
          <h3 className="font-heading font-bold text-slate-800 mb-2">Inspired to learn more?</h3>
          <p className="text-sm text-slate-500 mb-4">Book a consultation or class with Dee today.</p>
          <button onClick={() => window.open(APP_CONTENT.links.booking, '_blank')} className="w-full bg-purple-600 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-purple-700 transition-colors">
            Book Now
          </button>
        </div>
      </div>
    </div>
  );
};

const BookingModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-sm p-6 shadow-2xl relative animate-in slide-in-from-bottom duration-300">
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
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm animate-in fade-in">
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

const HomeScreen = ({ user, setTab, setShow
