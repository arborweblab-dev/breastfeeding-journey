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
