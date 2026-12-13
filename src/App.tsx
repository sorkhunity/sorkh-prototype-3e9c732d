import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, Sparkles, User, Shield, Award, Play, CheckCircle, Clock, 
  MessageSquare, Star, ArrowRight, ArrowLeft, LogOut, Lock, Mail, 
  ChevronRight, RefreshCw, AlertCircle, Check, X, Volume2, Mic, 
  HelpCircle, Settings, Users, BarChart2, Flame, Heart, Send, Plus
} from 'lucide-react';
import { INITIAL_COURSES, INITIAL_LESSONS, INITIAL_VOCABULARY, SUBSCRIPTION_PLANS } from './data/mockData';
import { Course, Lesson, VocabularyItem, SubscriptionPlan, PurchaseRequest, UserProfile } from './types';

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState<'catalog' | 'lesson' | 'chat' | 'dashboard' | 'pricing' | 'admin' | 'auth'>('catalog');
  
  // Data states
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(INITIAL_COURSES[0]);
  const [lessons, setLessons] = useState<Lesson[]>(INITIAL_LESSONS);
  const [currentLesson, setCurrentLesson] = useState<Lesson>(INITIAL_LESSONS[0]);
  const [vocabulary, setVocabulary] = useState<VocabularyItem[]>(INITIAL_VOCABULARY);
  const [purchases, setPurchases] = useState<PurchaseRequest[]>([]);
  
  // UI helpers
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Login form state
  const [loginEmail, setLoginEmail] = useState('owner@sorkh.app');
  const [loginPassword, setLoginPassword] = useState('123456');
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [learningGoal, setLearningGoal] = useState('مکالمه روان و بدون استرس');
  const [englishLevel, setEnglishLevel] = useState('مبتدی');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  // Chatbot state
  const [chatMessages, setChatMessages] = useState<{ id: string; sender: 'user' | 'ai'; text: string; translation?: string; time: string }[]>([
    { id: '1', sender: 'ai', text: 'Hi there! Welcome to T.key AI conversation room. How are you feeling today?', translation: 'سلام! به اتاق مکالمه هوش مصنوعی T.key خوش آمدید. امروز چطورید؟', time: '۱۰:۰۰' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isAiThinking, setIsAiThinking] = useState(false);

  // Admin users list state
  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [adminSearch, setAdminSearch] = useState('');

  // Show Toast helper
  const showToast = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Auth bootstrap
  useEffect(() => {
    async function checkAuth() {
      try {
        const me = await auth.me();
        if (me && me.user) {
          setCurrentUser(me.user as UserProfile);
        } else {
          // Default guest profile if needed
          setCurrentUser(null);
        }
      } catch (err) {
        console.error('Auth check error', err);
      } finally {
        setAuthLoading(false);
      }
    }
    checkAuth();
  }, []);

  // Fetch initial purchases and users for admin
  useEffect(() => {
    async function loadBackendData() {
      try {
        const pList = await db.list('purchases', { order: { field: 'created_at', dir: 'desc' } });
        if (pList && pList.length > 0) {
          setPurchases(pList);
        } else {
          // Seed demo purchases
          const demoPurchases: PurchaseRequest[] = [
            { id: 'p-1', planId: 'plan-silver', planName: 'پلن نقره‌ای پیشرفته', amount: 299000, currency: 'تومان', status: 'pending', userName: 'سارا احمدی', userEmail: 'sara@example.com', createdAt: '1403/12/10' },
            { id: 'p-2', planId: 'plan-gold', planName: 'پلن طلایی VIP', amount: 599000, currency: 'تومان', status: 'approved', userName: 'علی رضایی', userEmail: 'ali@example.com', createdAt: '1403/12/08' }
          ];
          setPurchases(demoPurchases);
        }

        const uList = await db.list('profiles', { order: { field: 'created_at', dir: 'desc' } });
        if (uList && uList.length > 0) {
          setAdminUsers(uList);
        } else {
          setAdminUsers([
            { id: 'u-1', name: 'سارا احمدی', email: 'sara@example.com', role: 'member', status: 'active', profile: { learningGoal: 'مکالمه سفر', englishLevel: 'مبتدی' }, streakDays: 5, xpPoints: 420, completedLessons: ['lesson-1'] },
            { id: 'u-2', name: 'مدیر کل Sorkh', email: 'owner@sorkh.app', role: 'owner', status: 'active', profile: { learningGoal: 'مدیریت پلتفرم', englishLevel: 'پیشرفته' }, streakDays: 30, xpPoints: 3400, completedLessons: ['lesson-1', 'lesson-2'] }
          ]);
        }
      } catch (e) {
        console.error('Failed loading db data', e);
      }
    }
    loadBackendData();
  }, []);

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const res = await auth.login({ email: loginEmail, password: loginPassword });
      if (res && res.user) {
        setCurrentUser(res.user as UserProfile);
        showToast(`خوش آمدید، ${res.user.name || loginEmail}`);
        if (res.user.role === 'owner' || res.user.role === 'admin') {
          setCurrentTab('admin');
        } else {
          setCurrentTab('catalog');
        }
      } else {
        setAuthError('ایمیل یا رمز عبور نامعتبر است.');
      }
    } catch (err: any) {
      setAuthError(err.message || 'خطا در ورود به سیستم');
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Register handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerName || !registerEmail || !registerPassword) {
      setAuthError('لطفاً تمام فیلدهای الزامی را پر کنید.');
      return;
    }
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const res = await auth.register({
        name: registerName,
        email: registerEmail,
        password: registerPassword,
        profile: { learningGoal, englishLevel, ageGroup: 'نوجوان (۱۳-۱۸)' }
      });
      if (res && res.user) {
        setCurrentUser(res.user as UserProfile);
        showToast('حساب کاربری شما با موفقیت ساخته شد!');
        setCurrentTab('catalog');
      } else {
        setAuthError('خطا در ثبت‌نام کاربر.');
      }
    } catch (err: any) {
      setAuthError(err.message || 'خطا در ثبت‌نام');
    } finally {
      setAuthSubmitting(false);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await auth.logout();
      setCurrentUser(null);
      setCurrentTab('catalog');
      showToast('با موفقیت خارج شدید.', 'info');
    } catch (e) {
      setCurrentUser(null);
      setCurrentTab('catalog');
    }
  };

  // Purchase plan handler
  const handlePurchasePlan = async (plan: SubscriptionPlan) => {
    if (!currentUser) {
      setCurrentTab('auth');
      showToast('لطفاً ابتدا وارد حساب کاربری خود شوید.', 'info');
      return;
    }
    try {
      await auth.purchasePlan({
        planId: plan.id,
        planName: plan.name,
        amount: plan.priceAmount,
        currency: plan.currency
      });
      const newReq: PurchaseRequest = {
        id: 'p-' + Date.now(),
        planId: plan.id,
        planName: plan.name,
        amount: plan.priceAmount,
        currency: plan.currency,
        status: 'pending',
        userName: currentUser.name,
        userEmail: currentUser.email,
        createdAt: 'امروز'
      };
      setPurchases([newReq, ...purchases]);
      showToast(`درخواست خرید ${plan.name} ثبت شد و در انتظار تایید مدیر است.`);
    } catch (e) {
      showToast('خطا در ثبت درخواست خرید.', 'error');
    }
  };

  // Admin actions: review purchase
  const handleReviewPurchase = async (purchaseId: string, status: 'approved' | 'rejected', note: string = '') => {
    try {
      await auth.reviewPurchase(purchaseId, status, note || (status === 'approved' ? 'تایید شد' : 'رد شد'));
      setPurchases(purchases.map(p => p.id === purchaseId ? { ...p, status, adminNote: note } : p));
      showToast(status === 'approved' ? 'درخواست اشتراک تایید شد.' : 'درخواست اشتراک رد شد.');
    } catch (e) {
      showToast('خطا در به‌روزرسانی وضعیت درخواست.', 'error');
    }
  };

  // Admin action: change user status
  const handleToggleUserStatus = async (userId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await auth.setUserStatus(userId, nextStatus as any);
      setAdminUsers(adminUsers.map(u => u.id === userId ? { ...u, status: nextStatus as any } : u));
      showToast('وضعیت کاربر به‌روز شد.');
    } catch (e) {
      showToast('خطا در تغییر وضعیت کاربر.', 'error');
    }
  };

  // Chat message send handler
  const handleSendChatMessage = async () => {
    if (!chatInput.trim()) return;
    const userText = chatInput.trim();
    const newMsg = {
      id: 'm-' + Date.now(),
      sender: 'user' as const,
      text: userText,
      time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, newMsg]);
    setChatInput('');
    setIsAiThinking(true);

    try {
      const aiReply = await ai.generate(
        `You are a friendly, encouraging AI English teacher named T.key for teenagers. The student said: "${userText}". Reply in natural English suitable for a beginner/intermediate teenager, and include a short Persian translation in parentheses. Keep it concise, helpful, and kind.`
      );
      
      const aiMsg = {
        id: 'm-' + (Date.now() + 1),
        sender: 'ai' as const,
        text: aiReply || 'That is wonderful! Let us keep practicing your English conversation.',
        time: new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })
      };
      setChatMessages(prev => [...prev, aiMsg]);
    } catch (e) {
      setChatMessages(prev => [...prev, {
        id: 'm-' + (Date.now() + 1),
        sender: 'ai',
        text: 'Great job trying! Let us continue our practice.',
        time: 'اکنون'
      }]);
    } finally {
      setIsAiThinking(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#3F51B5] flex flex-col items-center justify-center text-white" dir="rtl">
        <div className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full animate-spin mb-4" />
        <h2 className="text-xl font-bold">پلتفرم هوشمند یادگیری زبان T.key</h2>
        <p className="text-white/80 text-sm mt-2">در حال بارگذاری اطلاعات سامانه...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#3F51B5] flex flex-col selection:bg-[#3F51B5] selection:text-white" dir="rtl">
      
      {/* Toast Notification */}
      {toastMessage && (
        <aside aria-label="اطلاعیه سیستم" className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-[#3F51B5] text-white px-5 py-3 rounded-xl shadow-xl flex items-center gap-3 animate-bounce">
          {toastMessage.type === 'success' ? <CheckCircle className="w-5 h-5 text-[#7986CB]" /> : <AlertCircle className="w-5 h-5 text-[#7986CB]" />}
          <span className="text-sm font-medium">{toastMessage.text}</span>
        </aside>
      )}

      {/* Top Header Navbar */}
      <header className="bg-[#3F51B5] text-white sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('catalog')}>
            <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20 shadow-inner">
              <Sparkles className="w-7 h-7 text-[#F5F5F7]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-2xl tracking-tight text-white">T.key</span>
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-medium text-[#F5F5F7]">متد EUD</span>
              </div>
              <p className="text-xs text-white/80 font-light hidden sm:block">پلتفرم هوش مصنوعی یادگیری زبان نوجوانان</p>
            </div>
          </div>

          {/* Nav Links */}
          <nav aria-label="ناوبری اصلی" className="hidden md:flex items-center gap-1 bg-[#7986CB]/40 p-1.5 rounded-2xl border border-white/10">
            <button 
              onClick={() => setCurrentTab('catalog')} 
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${currentTab === 'catalog' ? 'bg-white text-[#3F51B5] shadow' : 'text-white hover:bg-white/10'}`}
            >
              کاتالوگ دوره‌ها
            </button>
            <button 
              onClick={() => setCurrentTab('chat')} 
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5 ${currentTab === 'chat' ? 'bg-white text-[#3F51B5] shadow' : 'text-white hover:bg-white/10'}`}
            >
              <MessageSquare className="w-4 h-4 text-[#7986CB]" />
              چت‌بات مکالمه هوشمند
            </button>
            {currentUser && (
              <button 
                onClick={() => setCurrentTab('dashboard')} 
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5 ${currentTab === 'dashboard' ? 'bg-white text-[#3F51B5] shadow' : 'text-white hover:bg-white/10'}`}
              >
                <BarChart2 className="w-4 h-4 text-[#7986CB]" />
                داشبورد پیشرفت
              </button>
            )}
            <button 
              onClick={() => setCurrentTab('pricing')} 
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${currentTab === 'pricing' ? 'bg-white text-[#3F51B5] shadow' : 'text-white hover:bg-white/10'}`}
            >
              اشتراک‌ها و قیمت‌گذاری
            </button>
            {currentUser && (currentUser.role === 'owner' || currentUser.role === 'admin') && (
              <button 
                onClick={() => setCurrentTab('admin')} 
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5 bg-[#7986CB] text-[#F5F5F7] font-bold shadow hover:bg-[#7986CB]`}
              >
                <Shield className="w-4 h-4" />
                پنل مدیریت ادمین
              </button>
            )}
          </nav>

          {/* User Account / Auth Action */}
          <div className="flex items-center gap-3">
            {currentUser ? (
              <div className="flex items-center gap-3 bg-white/10 px-3.5 py-2 rounded-2xl border border-white/20">
                <div className="w-9 h-9 rounded-xl bg-white text-[#3F51B5] font-bold flex items-center justify-center text-sm shadow">
                  {currentUser.name ? currentUser.name.charAt(0) : 'کاربر'}
                </div>
                <div className="hidden lg:block text-start">
                  <div className="text-xs font-bold text-white">{currentUser.name || 'کاربر عزیز'}</div>
                  <div className="text-[10px] text-white/80">{currentUser.role === 'owner' ? 'مدیر ارشد' : currentUser.role === 'admin' ? 'ادمین' : 'زبان‌آموز'}</div>
                </div>
                <button 
                  onClick={handleLogout}
                  title="خروج از حساب"
                  className="p-2 rounded-xl hover:bg-white/20 text-white/90 transition-colors ml-1"
                  aria-label="خروج از حساب"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button 
                onClick={() => setCurrentTab('auth')}
                className="bg-[#F5F5F7] text-[#3F51B5] px-5 py-2.5 rounded-2xl font-bold text-sm shadow-md hover:bg-white transition-all flex items-center gap-2"
              >
                <User className="w-4 h-4" />
                ورود / ثبت‌نام
              </button>
            )}
          </div>

        </div>

        {/* Mobile Submenu Bar */}
        <div className="flex md:hidden bg-[#7986CB]/80 px-4 py-2 gap-2 overflow-x-auto text-xs font-medium">
          <button onClick={() => setCurrentTab('catalog')} className={`whitespace-nowrap px-3 py-1.5 rounded-lg ${currentTab === 'catalog' ? 'bg-white text-[#3F51B5]' : 'text-white'}`}>کاتالوگ دوره‌ها</button>
          <button onClick={() => setCurrentTab('chat')} className={`whitespace-nowrap px-3 py-1.5 rounded-lg ${currentTab === 'chat' ? 'bg-white text-[#3F51B5]' : 'text-white'}`}>چت‌بات هوشمند</button>
          {currentUser && <button onClick={() => setCurrentTab('dashboard')} className={`whitespace-nowrap px-3 py-1.5 rounded-lg ${currentTab === 'dashboard' ? 'bg-white text-[#3F51B5]' : 'text-white'}`}>داشبورد</button>}
          <button onClick={() => setCurrentTab('pricing')} className={`whitespace-nowrap px-3 py-1.5 rounded-lg ${currentTab === 'pricing' ? 'bg-white text-[#3F51B5]' : 'text-white'}`}>اشتراک‌ها</button>
          {currentUser && (currentUser.role === 'owner' || currentUser.role === 'admin') && (
            <button onClick={() => setCurrentTab('admin')} className={`whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#7986CB] text-[#F5F5F7] font-bold`}>مدیریت ادمین</button>
          )}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* 1. CATALOG TAB */}
        {currentTab === 'catalog' && (
          <div className="space-y-12">
            
            {/* Hero Section */}
            <div className="relative rounded-3xl bg-gradient-to-l from-[#3F51B5] to-[#7986CB] text-white p-8 md:p-12 overflow-hidden shadow-2xl flex flex-col md:flex-row items-center gap-8">
              <div className="absolute -left-10 -bottom-10 w-72 h-72 bg-white/10 rounded-full blur-2xl pointer-events-none" />
              <div className="flex-1 space-y-6 z-10">
                <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-xs font-bold text-white border border-white/20">
                  <Sparkles className="w-4 h-4 text-[#7986CB] animate-pulse" />
                  نسل جدید آموزش زبان با روش اختصاصی EUD
                </div>
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                  انگلیسی را مثل زبان مادری، بدون استرس و با انیمیشن یاد بگیرید!
                </h1>
                <p className="text-base sm:text-lg text-white/95 leading-relaxed max-w-2xl font-light">
                  پلتفرم T.key مخصوص نوجوانان طراحی شده است. یادگیری واژگان کاربردی با سیستم لایتنر هوشمند، تمرین مکالمه صوتی با هوش مصنوعی و دوره‌های تعاملی جذاب.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <button 
                    onClick={() => {
                      const firstC = courses[0];
                      setSelectedCourse(firstC);
                      setCurrentTab('lesson');
                    }}
                    className="bg-[#F5F5F7] text-[#3F51B5] px-8 py-4 rounded-2xl font-bold shadow-lg hover:bg-white transition-all flex items-center gap-2.5 text-base"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    شروع رایگان اولین درس
                  </button>
                  <button 
                    onClick={() => setCurrentTab('pricing')}
                    className="bg-white/15 hover:bg-white/25 text-white border border-white/30 px-7 py-4 rounded-2xl font-bold transition-all text-base"
                  >
                    مشاهده پلن‌های اشتراک
                  </button>
                </div>
              </div>

              {/* Hero Image */}
              <div className="w-full md:w-[420px] aspect-video md:aspect-square relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/25 z-10">
                <img 
                  src="/__l5e/assets-v1/459d47c5-f16d-4fab-a010-5ab0d6e5f8eb/prototype-education.jpg" 
                  alt="یادگیری جذاب زبان انگلیسی نوجوانان با T.key"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-6">
                  <div className="text-white">
                    <span className="text-xs bg-[#7986CB] text-[#F5F5F7] px-2.5 py-1 rounded-md font-bold">محبوب‌ترین دوره</span>
                    <h3 className="text-lg font-bold mt-1">مکالمه آسان با انیمیشن‌های روزمره</h3>
                  </div>
                </div>
              </div>
            </div>

            {/* Features Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#3F51B5]/10 text-[#F5F5F7] flex items-center justify-center font-bold">
                  <Flame className="w-6 h-6 text-[#3F51B5]" />
                </div>
                <div>
                  <div className="text-xl font-black text-[#3F51B5]">۹۸٪</div>
                  <div className="text-xs text-slate-500 font-medium">رضایت زبان‌آموزان نوجوان</div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#7986CB]/10 text-[#F5F5F7] flex items-center justify-center font-bold">
                  <Users className="w-6 h-6 text-[#7986CB]" />
                </div>
                <div>
                  <div className="text-xl font-black text-[#3F51B5]">۳,۲۰۰+</div>
                  <div className="text-xs text-slate-500 font-medium">زبان‌آموز فعال</div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#F5F5F7] text-[#3F51B5] flex items-center justify-center font-bold">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xl font-black text-[#3F51B5]">متد EUD</div>
                  <div className="text-xs text-slate-500 font-medium">یادگیری تعاملی ویدیو</div>
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#F5F5F7] text-[#3F51B5] flex items-center justify-center font-bold">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xl font-black text-[#3F51B5]">۲۴/۷</div>
                  <div className="text-xs text-slate-500 font-medium">چت‌بات هوشمند مکالمه</div>
                </div>
              </div>
            </div>

            {/* Courses Section */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#3F51B5]">کاتالوگ دوره‌های آموزشی T.key</h2>
                  <p className="text-sm text-slate-600">دوره‌های طراحی شده برای سنین ۱۳ تا ۱۹ سال با زیرنویس هوشمند و تست‌های لایتنر</p>
                </div>
                <div className="flex gap-2">
                  <span className="text-xs font-bold bg-[#3F51B5]/10 text-[#F5F5F7] px-3.5 py-1.5 rounded-xl">همه دوره‌ها ({courses.length})</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {courses.map(course => (
                  <div 
                    key={course.id}
                    className="bg-white rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 border border-slate-100 flex flex-col group cursor-pointer"
                    onClick={() => {
                      setSelectedCourse(course);
                      setCurrentTab('lesson');
                    }}
                  >
                    <div className="relative aspect-video overflow-hidden bg-slate-100">
                      <img 
                        src={course.image} 
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md text-[#3F51B5] font-bold text-xs px-3 py-1 rounded-full shadow">
                        {course.level}
                      </div>
                      <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md text-white text-xs px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 text-[#7986CB] fill-[#7986CB]" />
                        <span>{course.rating}</span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <span className="text-xs font-medium text-[#F5F5F7] bg-[#7986CB]/10 px-2.5 py-0.5 rounded-md">{course.category}</span>
                        <h3 className="font-bold text-base text-[#3F51B5] group-hover:text-[#3F51B5] transition-colors line-clamp-1">{course.title}</h3>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{course.description}</p>
                      </div>

                      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <div className="flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-[#3F51B5]" />
                          <span>{course.lessonsCount} درس تعاملی</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4 text-[#7986CB]" />
                          <span>{course.durationMinutes} دقیقه</span>
                        </div>
                      </div>

                      <button 
                        className="w-full bg-[#3F51B5] hover:bg-[#3F51B5]/90 text-white font-bold py-2.5 rounded-xl transition-colors text-sm flex items-center justify-center gap-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedCourse(course);
                          setCurrentTab('lesson');
                        }}
                      >
                        <Play className="w-4 h-4 fill-current" />
                        ورود به درس و ویدیو
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* 2. LESSON PLAYER & EUD TRANSCRIPT TAB */}
        {currentTab === 'lesson' && selectedCourse && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <button 
                onClick={() => setCurrentTab('catalog')}
                className="text-sm font-bold text-[#3F51B5] hover:underline flex items-center gap-2"
              >
                <ArrowRight className="w-4 h-4" />
                بازگشت به کاتالوگ دوره‌ها
              </button>
              <div className="text-xs font-medium bg-[#7986CB]/10 text-[#F5F5F7] px-3 py-1 rounded-lg">
                دوره فعال: {selectedCourse.title}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Main Player & Transcript Column */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Video Container */}
                <div className="bg-black rounded-3xl overflow-hidden shadow-2xl relative aspect-video flex flex-col items-center justify-center">
                  <video 
                    controls 
                    poster={selectedCourse.image}
                    className="w-full h-full object-cover"
                    src={currentLesson.videoUrl || 'https://www.w3schools.com/html/mov_bbb.mp4'}
                  />
                  <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white text-xs px-3 py-1.5 rounded-full flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#7986CB] animate-ping" />
                    متد تعاملی EUD (زیرنویس همزمان)
                  </div>
                </div>

                {/* Lesson Info */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold bg-[#3F51B5]/10 text-[#F5F5F7] px-3 py-1 rounded-full">{currentLesson.duration}</span>
                    <span className="text-xs text-slate-500 font-medium">سطح: {selectedCourse.level}</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-[#3F51B5]">{currentLesson.title}</h1>
                  <p className="text-sm text-slate-600 leading-relaxed">{currentLesson.summary}</p>
                </div>

                {/* EUD Transcript Box */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#3F51B5] flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#3F51B5]" />
                      متن زیرنویس هوشمند EUD (انگلیسی و فارسی)
                    </h3>
                    <span className="text-xs text-[#7986CB] font-medium">کلیک روی عبارت برای تلفظ</span>
                  </div>

                  <div className="space-y-3">
                    {currentLesson.eudTranscript.map((t, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-[#F5F5F7] border border-slate-200/60 hover:border-[#3F51B5] transition-all space-y-2">
                        <div className="flex items-center justify-between text-xs text-[#3F51B5] font-semibold">
                          <span>زمان: {t.startTime} ثانیه - {t.endTime} ثانیه</span>
                          <span className="bg-[#7986CB]/10 text-[#F5F5F7] px-2 py-0.5 rounded text-[11px]">{t.keyVocabulary}</span>
                        </div>
                        <div className="text-base font-bold text-[#3F51B5] font-mono" dir="ltr" style={{ textAlign: 'left' }}>
                          {t.enText}
                        </div>
                        <div className="text-sm text-slate-600 font-medium">
                          {t.faText}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quiz Section */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                  <h3 className="font-bold text-lg text-[#3F51B5] flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-[#3F51B5]" />
                    آزمون کوتاه سنجش یادگیری درس
                  </h3>
                  
                  {currentLesson.quiz.map((q, qIdx) => (
                    <div key={qIdx} className="space-y-3 p-4 rounded-2xl bg-[#F5F5F7] border border-slate-200">
                      <div className="font-bold text-sm text-[#3F51B5]">{qIdx + 1}. {q.question}</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, oIdx) => (
                          <button 
                            key={oIdx}
                            onClick={() => {
                              if (oIdx === q.correctIndex) {
                                showToast('پاسخ صحیح بود! آفرین 🌟');
                              } else {
                                showToast('پاسخ نادرست. دوباره تلاش کنید.', 'error');
                              }
                            }}
                            className="text-start text-xs font-medium p-3 rounded-xl bg-white border border-slate-200 hover:border-[#3F51B5] hover:bg-[#3F51B5]/5 transition-all"
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

              </div>

              {/* Sidebar: Course Lessons List & Leitner Flashcards */}
              <div className="space-y-6">
                
                {/* Lessons Playlist */}
                <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                  <h3 className="font-bold text-base text-[#3F51B5] flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#3F51B5]" />
                    سرفصل‌های دوره ({lessons.length})
                  </h3>

                  <div className="space-y-2">
                    {lessons.map((les, index) => (
                      <div 
                        key={les.id}
                        onClick={() => setCurrentLesson(les)}
                        className={`p-3.5 rounded-2xl cursor-pointer transition-all flex items-center justify-between ${currentLesson.id === les.id ? 'bg-[#3F51B5] text-white shadow-md' : 'bg-[#F5F5F7] hover:bg-slate-100 text-[#3F51B5]'}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs ${currentLesson.id === les.id ? 'bg-white text-[#3F51B5]' : 'bg-[#3F51B5]/10 text-[#F5F5F7]'}`}>
                            {index + 1}
                          </div>
                          <div>
                            <div className="text-xs font-bold line-clamp-1">{les.title}</div>
                            <div className={`text-[10px] ${currentLesson.id === les.id ? 'text-white/80' : 'text-slate-500'}`}>{les.duration}</div>
                          </div>
                        </div>
                        <Play className={`w-4 h-4 ${currentLesson.id === les.id ? 'text-white' : 'text-slate-400'}`} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Leitner Box Quick Widget */}
                <div className="bg-gradient-to-br from-[#7986CB]/20 to-[#3F51B5]/20 p-6 rounded-3xl border border-[#3F51B5]/20 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-base text-[#3F51B5] flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      جعبه لایتنر هوشمند لغات
                    </h3>
                    <span className="text-xs font-bold bg-[#3F51B5] text-white px-2.5 py-1 rounded-full">{vocabulary.length} لغت</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    لغات آموخته‌شده در این درس به‌طور خودکار برای تکرار در جعبه لایتنر شما ثبت شدند.
                  </p>

                  <div className="space-y-2">
                    {vocabulary.slice(0, 3).map(v => (
                      <div key={v.id} className="bg-white p-3.5 rounded-2xl shadow-sm border border-slate-100 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-xs text-[#3F51B5]" dir="ltr" style={{ textAlign: 'left' }}>{v.term}</div>
                          <div className="text-[11px] text-slate-600 font-medium">{v.meaning}</div>
                        </div>
                        <span className="text-[10px] font-bold bg-[#F5F5F7] text-[#3F51B5] px-2 py-0.5 rounded-md">جعبه {v.boxLevel}</span>
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={() => setCurrentTab('dashboard')}
                    className="w-full bg-[#3F51B5] hover:bg-[#3F51B5]/90 text-white font-bold py-2.5 rounded-xl text-xs transition-colors"
                  >
                    مدیریت جعبه لایتنر در داشبورد
                  </button>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* 3. AI CHATBOT CONVERSATION TAB */}
        {currentTab === 'chat' && (
          <div className="space-y-6 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-[#3F51B5] flex items-center gap-2">
                  <MessageSquare className="w-6 h-6 text-[#3F51B5]" />
                  چت‌بات مکالمه صوتی هوشمند T.key
                </h1>
                <p className="text-sm text-slate-600 mt-1">تمرین مکالمه انگلیسی بدون هیچ‌گونه استرس؛ به زبان انگلیسی بنویسید یا صحبت کنید تا هوش مصنوعی پاسخ دهد.</p>
              </div>
              <div className="hidden sm:flex items-center gap-2 bg-[#F5F5F7] text-[#3F51B5] px-4 py-2 rounded-2xl text-xs font-bold border border-[#F5F5F7]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3F51B5] animate-pulse" />
                آماده گفتگو
              </div>
            </div>

            {/* Chat Messages Box */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 flex flex-col h-[500px]">
              <div className="flex-1 overflow-y-auto space-y-4 pr-2">
                {chatMessages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-start' : 'justify-end'}`}>
                    <div className={`max-w-[80%] rounded-2xl p-4 shadow-sm space-y-1.5 ${msg.sender === 'user' ? 'bg-[#3F51B5] text-white rounded-br-none' : 'bg-[#F5F5F7] text-[#3F51B5] border border-slate-200 rounded-bl-none'}`}>
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-[11px] font-bold opacity-80">{msg.sender === 'user' ? 'شما' : 'هوش مصنوعی T.key'}</span>
                        <span className="text-[10px] opacity-70">{msg.time}</span>
                      </div>
                      <div className="text-sm font-medium" dir={msg.sender === 'user' ? 'ltr' : 'ltr'} style={{ textAlign: 'left' }}>
                        {msg.text}
                      </div>
                      {msg.translation && (
                        <div className="text-xs opacity-90 pt-1 border-t border-slate-300/40" dir="rtl">
                          ترجمه: {msg.translation}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isAiThinking && (
                  <div className="flex justify-end">
                    <div className="bg-[#F5F5F7] text-slate-500 p-4 rounded-2xl text-xs flex items-center gap-2 border border-slate-200">
                      <RefreshCw className="w-4 h-4 animate-spin text-[#3F51B5]" />
                      هوش مصنوعی T.key در حال نوشتن پاسخ...
                    </div>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                <button 
                  onClick={() => {
                    setChatInput('Hello! I want to practice ordering coffee in English.');
                  }}
                  className="hidden sm:flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] hover:bg-slate-100 text-[#3F51B5] text-xs font-bold border border-slate-200 transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  پیشنهاد جمله
                </button>
                <input 
                  type="text"
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSendChatMessage()}
                  placeholder="پیام خود را به انگلیسی بنویسید... (مثلا: Hello, how are you?)"
                  className="flex-1 bg-[#F5F5F7] border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#3F51B5] text-start"
                  dir="ltr"
                />
                <button 
                  onClick={handleSendChatMessage}
                  disabled={isAiThinking || !chatInput.trim()}
                  className="bg-[#3F51B5] hover:bg-[#3F51B5]/90 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 shadow"
                >
                  <Send className="w-4 h-4" />
                  ارسال
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 4. PROGRESS DASHBOARD TAB */}
        {currentTab === 'dashboard' && (
          <div className="space-y-8">
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 bg-[#3F51B5]/10 text-[#F5F5F7] px-3.5 py-1 rounded-full text-xs font-bold">
                  <BarChart2 className="w-4 h-4" />
                  گزارش جامع پیشرفت یادگیری
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#3F51B5]">سلام، {currentUser?.name || 'زبان‌آموز عزیز'}! خوش آمدید</h1>
                <p className="text-sm text-slate-600">عملکرد شما در یادگیری واژگان و مکالمه در وضعیت عالی قرار دارد.</p>
              </div>
              <div className="flex gap-4">
                <div className="bg-[#F5F5F7] p-4 rounded-2xl border border-slate-200 text-center min-w-[110px]">
                  <div className="text-2xl font-black text-[#3F51B5]">{currentUser?.streakDays || 5} روز</div>
                  <div className="text-xs text-slate-500 font-medium mt-1">استریک مداوم 🔥</div>
                </div>
                <div className="bg-[#F5F5F7] p-4 rounded-2xl border border-slate-200 text-center min-w-[110px]">
                  <div className="text-2xl font-black text-[#3F51B5]">{currentUser?.xpPoints || 420}</div>
                  <div className="text-xs text-slate-500 font-medium mt-1">امتیاز XP ⭐</div>
                </div>
              </div>
            </div>

            {/* Leitner Flashcards Management Section */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#3F51B5]">جعبه لایتنر هوشمند لغات</h2>
                  <p className="text-sm text-slate-600">لغاتی که برای مرور امروز آماده هستند</p>
                </div>
                <button 
                  onClick={() => {
                    const newTerm = prompt('نام لغت جدید انگلیسی:');
                    if (!newTerm) return;
                    const meaning = prompt('معنی فارسی لغت:');
                    if (!meaning) return;
                    const newItem: VocabularyItem = {
                      id: 'vocab-' + Date.now(),
                      term: newTerm,
                      meaning: meaning,
                      pronunciation: '/standard/',
                      example: 'Example sentence here.',
                      boxLevel: 1,
                      nextReviewDate: 'امروز'
                    };
                    setVocabulary([newItem, ...vocabulary]);
                    showToast('لغت جدید به جعبه لایتنر اضافه شد!');
                  }}
                  className="bg-[#3F51B5] text-white px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-[#3F51B5]/90 transition-all shadow"
                >
                  <Plus className="w-4 h-4" />
                  افزودن لغت جدید
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {vocabulary.map(v => (
                  <div key={v.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold bg-[#3F51B5]/10 text-[#F5F5F7] px-2.5 py-1 rounded-lg">جعبه {v.boxLevel}</span>
                        <span className="text-[11px] text-slate-400">مرور: {v.nextReviewDate}</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#3F51B5]" dir="ltr" style={{ textAlign: 'left' }}>{v.term}</h3>
                      <div className="text-sm font-semibold text-[#3F51B5]">{v.meaning}</div>
                      <p className="text-xs text-slate-500 italic" dir="ltr" style={{ textAlign: 'left' }}>{v.example}</p>
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex gap-2">
                      <button 
                        onClick={() => {
                          setVocabulary(vocabulary.map(item => item.id === v.id ? { ...item, boxLevel: Math.min(5, item.boxLevel + 1) } : item));
                          showToast('لغت به جعبه بالاتر منتقل شد! عالیه 🚀');
                        }}
                        className="flex-1 bg-[#F5F5F7] hover:bg-[#F5F5F7] text-[#3F51B5] font-bold py-2 rounded-xl text-xs transition-colors"
                      >
                        بلدم (ارتقا)
                      </button>
                      <button 
                        onClick={() => {
                          setVocabulary(vocabulary.map(item => item.id === v.id ? { ...item, boxLevel: 1 } : item));
                          showToast('لغت به جعبه اول برگشت برای تکرار.', 'info');
                        }}
                        className="px-3 bg-[#F5F5F7] hover:bg-[#F5F5F7] text-[#3F51B5] font-bold py-2 rounded-xl text-xs transition-colors"
                      >
                        نیاز به تکرار
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Parent Progress Report Card */}
            <div className="bg-gradient-to-br from-[#7986CB]/15 to-[#3F51B5]/15 p-8 rounded-3xl border border-[#3F51B5]/20 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#3F51B5] text-white flex items-center justify-center font-bold shadow">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-[#3F51B5]">گزارش ویژه والدین T.key</h3>
                  <p className="text-xs text-slate-600">اطمینان خاطر والدین از پیشرفت مستمر فرزندان در یادگیری زبان</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="text-xs text-slate-500">وضعیت تمرین مکالمه</div>
                  <div className="text-base font-bold text-[#3F51B5] mt-1">فعال و منظم (روزانه)</div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="text-xs text-slate-500">دوره‌های تکمیل شده</div>
                  <div className="text-base font-bold text-[#3F51B5] mt-1">۲ دوره از ۸ درس</div>
                </div>
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                  <div className="text-xs text-slate-500">واژگان یادگرفته‌شده</div>
                  <div className="text-base font-bold text-[#3F51B5] mt-1">{vocabulary.length} واژه کلیدی</div>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* 5. PRICING TAB */}
        {currentTab === 'pricing' && (
          <div className="space-y-12 max-w-5xl mx-auto">
            <div className="text-center space-y-4">
              <span className="text-xs font-bold bg-[#3F51B5]/10 text-[#F5F5F7] px-3.5 py-1 rounded-full">پلن‌های اشتراک T.key</span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#3F51B5]">سرمایه‌گذاری مطمئن برای آینده زبان‌آموز</h1>
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">یکی از پلن‌های زیر را انتخاب کنید تا دسترسی کامل به تمامی دوره‌های EUD و چت‌بات هوشمند فراهم شود.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {SUBSCRIPTION_PLANS.map(plan => (
                <div 
                  key={plan.id}
                  className={`bg-white rounded-3xl p-8 shadow-md border flex flex-col justify-between relative transition-all duration-300 hover:shadow-xl ${plan.popular ? 'border-[#3F51B5] ring-2 ring-[#3F51B5]/20' : 'border-slate-100'}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-4 right-1/2 translate-x-1/2 bg-[#3F51B5] text-white text-xs font-bold px-4 py-1.5 rounded-full shadow">
                      پیشنهاد ویژه (محبوب‌ترین)
                    </div>
                  )}

                  <div className="space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-[#3F51B5]">{plan.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">دوره {plan.period}</p>
                    </div>

                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl sm:text-4xl font-black text-[#3F51B5]">{(plan.priceAmount ?? 0).toLocaleString()}</span>
                      <span className="text-xs font-bold text-slate-500">{plan.currency}</span>
                    </div>

                    <ul className="space-y-3 pt-4 border-t border-slate-100">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-center gap-3 text-xs text-slate-700">
                          <Check className="w-4 h-4 text-[#3F51B5] flex-shrink-0" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-8">
                    <button 
                      onClick={() => handlePurchasePlan(plan)}
                      className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all shadow ${plan.popular ? 'bg-[#3F51B5] hover:bg-[#3F51B5]/90 text-white' : 'bg-[#F5F5F7] hover:bg-slate-100 text-[#3F51B5] border border-slate-200'}`}
                    >
                      خرید اشتراک و ثبت درخواست
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. ADMIN PANEL TAB */}
        {currentTab === 'admin' && currentUser && (currentUser.role === 'owner' || currentUser.role === 'admin') && (
          <div className="space-y-8">
            <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 bg-[#F5F5F7] text-[#3F51B5] px-3.5 py-1 rounded-full text-xs font-bold">
                  <Shield className="w-4 h-4" />
                  پنل مدیریت اختصاصی ادمین Sorkh
                </div>
                <h1 className="text-2xl sm:text-3xl font-bold text-[#3F51B5] mt-2">مدیریت کاربران و درخواست‌های اشتراک</h1>
                <p className="text-sm text-slate-600">بررسی درخواست‌های خرید پلن و مدیریت وضعیت حساب کاربران سامانه T.key</p>
              </div>
              <div className="bg-[#3F51B5] text-white px-5 py-3 rounded-2xl text-xs font-bold shadow">
                نقش شما: {currentUser.role === 'owner' ? 'مدیر ارشد (Owner)' : 'ادمین'}
              </div>
            </div>

            {/* Purchases Requests Section */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sm:p-8 space-y-6">
              <h3 className="font-bold text-lg text-[#3F51B5] flex items-center gap-2">
                <Award className="w-5 h-5 text-[#3F51B5]" />
                درخواست‌های خرید اشتراک ({purchases.length})
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-[#F5F5F7] text-slate-500 border-b border-slate-200">
                      <th className="p-4 font-bold">کاربر</th>
                      <th className="p-4 font-bold">نام پلن</th>
                      <th className="p-4 font-bold">مبلغ</th>
                      <th className="p-4 font-bold">وضعیت</th>
                      <th className="p-4 font-bold">تاریخ</th>
                      <th className="p-4 font-bold text-center">عملیات ادمین</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {purchases.map(p => (
                      <tr key={p.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-bold text-[#3F51B5]">
                          <div>{p.userName || 'کاربر مهمان'}</div>
                          <div className="text-[10px] text-slate-400">{p.userEmail || '-'}</div>
                        </td>
                        <td className="p-4 font-medium">{p.planName}</td>
                        <td className="p-4 font-bold text-[#3F51B5]">{(p.amount ?? 0).toLocaleString()} {p.currency}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${p.status === 'approved' ? 'bg-[#F5F5F7] text-[#3F51B5]' : p.status === 'rejected' ? 'bg-[#F5F5F7] text-[#3F51B5]' : 'bg-[#F5F5F7] text-[#3F51B5]'}`}>
                            {p.status === 'approved' ? 'تایید شده' : p.status === 'rejected' ? 'رد شده' : 'در انتظار بررسی'}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500">{p.createdAt}</td>
                        <td className="p-4 text-center">
                          {p.status === 'pending' ? (
                            <div className="flex items-center justify-center gap-2">
                              <button 
                                onClick={() => handleReviewPurchase(p.id, 'approved')}
                                className="bg-[#3F51B5] hover:bg-[#3F51B5] text-white px-3 py-1.5 rounded-xl font-bold transition-colors"
                              >
                                تایید
                              </button>
                              <button 
                                onClick={() => {
                                  const note = prompt('دلیل رد درخواست (حداقل ۱۰ کاراکتر):');
                                  if (!note || note.length < 10) {
                                    alert('لطفاً دلیل رد درخواست را با حداقل ۱۰ کاراکتر وارد کنید.');
                                    return;
                                  }
                                  handleReviewPurchase(p.id, 'rejected', note);
                                }}
                                className="bg-[#3F51B5] hover:bg-[#3F51B5] text-white px-3 py-1.5 rounded-xl font-bold transition-colors"
                              >
                                رد
                              </button>
                            </div>
                          ) : (
                            <span className="text-slate-400 font-medium">بررسی شده</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Users Management Section */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h3 className="font-bold text-lg text-[#3F51B5] flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#3F51B5]" />
                  مدیریت کاربران سامانه ({adminUsers.length})
                </h3>
                <input 
                  type="text"
                  placeholder="جستجوی کاربر..."
                  value={adminSearch}
                  onChange={e => setAdminSearch(e.target.value)}
                  className="bg-[#F5F5F7] border border-slate-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-[#3F51B5] w-full sm:w-64"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead>
                    <tr className="bg-[#F5F5F7] text-slate-500 border-b border-slate-200">
                      <th className="p-4 font-bold">نام کاربر</th>
                      <th className="p-4 font-bold">ایمیل</th>
                      <th className="p-4 font-bold">نقش</th>
                      <th className="p-4 font-bold">هدف یادگیری</th>
                      <th className="p-4 font-bold">وضعیت حساب</th>
                      <th className="p-4 font-bold text-center">تغییر وضعیت</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {adminUsers.filter(u => u.name.includes(adminSearch) || u.email.includes(adminSearch)).map(u => (
                      <tr key={u.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-bold text-[#3F51B5]">{u.name}</td>
                        <td className="p-4 text-slate-600" dir="ltr" style={{ textAlign: 'left' }}>{u.email}</td>
                        <td className="p-4 font-medium">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${u.role === 'owner' ? 'bg-[#F5F5F7] text-[#3F51B5]' : 'bg-slate-100 text-slate-700'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500">{u.profile?.learningGoal || 'مکالمه عمومی'}</td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${u.status === 'active' ? 'bg-[#F5F5F7] text-[#3F51B5]' : 'bg-[#F5F5F7] text-[#3F51B5]'}`}>
                            {u.status === 'active' ? 'فعال' : 'معلق'}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <button 
                            onClick={() => handleToggleUserStatus(u.id, u.status)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${u.status === 'active' ? 'bg-[#F5F5F7] text-[#3F51B5] hover:bg-[#F5F5F7]' : 'bg-[#F5F5F7] text-[#3F51B5] hover:bg-[#F5F5F7]'}`}
                          >
                            {u.status === 'active' ? 'تعلیق حساب' : 'فعال‌سازی'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* 7. AUTHENTICATION TAB (Login & Register) */}
        {currentTab === 'auth' && (
          <div className="max-w-md mx-auto py-8">
            <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-8 space-y-6">
              
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-[#3F51B5]/10 text-[#F5F5F7] flex items-center justify-center mx-auto shadow-inner">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h1 className="text-2xl font-black text-[#3F51B5]">ورود یا ثبت‌نام در T.key</h1>
                <p className="text-xs text-slate-500">پلتفرم هوشمند یادگیری زبان انگلیسی نوجوانان</p>
              </div>

              {/* Tabs for Login / Register */}
              <div className="flex bg-[#F5F5F7] p-1 rounded-2xl border border-slate-200">
                <button 
                  onClick={() => setAuthMode('login')} 
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${authMode === 'login' ? 'bg-[#3F51B5] text-white shadow' : 'text-slate-600 hover:text-[#3F51B5]'}`}
                >
                  ورود به حساب
                </button>
                <button 
                  onClick={() => setAuthMode('register')} 
                  className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all ${authMode === 'register' ? 'bg-[#3F51B5] text-white shadow' : 'text-slate-600 hover:text-[#3F51B5]'}`}
                >
                  ثبت‌نام نوجوانان
                </button>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-[#F5F5F7] border border-[#F5F5F7] text-[#3F51B5] text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {authMode === 'login' ? (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">ایمیل کاربری</label>
                    <input 
                      type="email"
                      required
                      value={loginEmail}
                      onChange={e => setLoginEmail(e.target.value)}
                      placeholder="owner@sorkh.app یا ایمیل شما"
                      className="w-full bg-[#F5F5F7] border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#3F51B5] text-start"
                      dir="ltr"
                    />
                    <p className="text-[10px] text-slate-400">برای ورود ادمین از owner@sorkh.app استفاده کنید</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">رمز عبور</label>
                    <input 
                      type="password"
                      required
                      value={loginPassword}
                      onChange={e => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#F5F5F7] border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#3F51B5] text-start"
                      dir="ltr"
                    />
                  </div>

                  <button 
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full bg-[#3F51B5] hover:bg-[#3F51B5]/90 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl text-sm transition-all shadow flex items-center justify-center gap-2"
                  >
                    {authSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    ورود به سامانه T.key
                  </button>
                </form>
              ) : (
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">نام و نام خانوادگی زبان‌آموز</label>
                    <input 
                      type="text"
                      required
                      value={registerName}
                      onChange={e => setRegisterName(e.target.value)}
                      placeholder="مثال: پارسا راد"
                      className="w-full bg-[#F5F5F7] border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#3F51B5]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">ایمیل</label>
                    <input 
                      type="email"
                      required
                      value={registerEmail}
                      onChange={e => setRegisterEmail(e.target.value)}
                      placeholder="teen@example.com"
                      className="w-full bg-[#F5F5F7] border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#3F51B5] text-start"
                      dir="ltr"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">رمز عبور</label>
                    <input 
                      type="password"
                      required
                      value={registerPassword}
                      onChange={e => setRegisterPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-[#F5F5F7] border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:border-[#3F51B5] text-start"
                      dir="ltr"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">هدف یادگیری</label>
                      <select 
                        value={learningGoal}
                        onChange={e => setLearningGoal(e.target.value)}
                        className="w-full bg-[#F5F5F7] border border-slate-200 rounded-2xl px-3 py-3 text-xs focus:outline-none focus:border-[#3F51B5]"
                      >
                        <option value="مکالمه روان و بدون استرس">مکالمه روان و بدون استرس</option>
                        <option value="آمادگی برای مدرسه و امتحان">آمادگی مدرسه</option>
                        <option value="تماشای فیلم بدون زیرنویس">تماشای فیلم</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 block">سطح فعلی زبان</label>
                      <select 
                        value={englishLevel}
                        onChange={e => setEnglishLevel(e.target.value)}
                        className="w-full bg-[#F5F5F7] border border-slate-200 rounded-2xl px-3 py-3 text-xs focus:outline-none focus:border-[#3F51B5]"
                      >
                        <option value="مبتدی">مبتدی (Beginner)</option>
                        <option value="متوسط">متوسط (Intermediate)</option>
                        <option value="پیشرفته">پیشرفته (Advanced)</option>
                      </select>
                    </div>
                  </div>

                  <button 
                    type="submit"
                    disabled={authSubmitting}
                    className="w-full bg-[#3F51B5] hover:bg-[#3F51B5]/90 disabled:opacity-50 text-white font-bold py-3.5 rounded-2xl text-sm transition-all shadow flex items-center justify-center gap-2"
                  >
                    {authSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                    ثبت‌نام و شروع یادگیری T.key
                  </button>
                </form>
              )}

            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="bg-[#3F51B5] text-white py-12 mt-16 shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-[#7986CB]/40">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-white text-[#3F51B5] flex items-center font-black text-xl shadow-md">T</div>
                <span className="font-black text-xl text-white">T.key (تی‌کی)</span>
              </div>
              <p className="text-sm text-white/80 leading-relaxed">
                پلتفرم هوشمند یادگیری زبان انگلیسی از طریق انیمیشن و مکالمه طبیعی برای نوجوانان با تکنولوژی EUD.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-3 text-sm">دسترسی سریع</h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li><button onClick={() => setCurrentTab('catalog')} className="hover:text-white transition-colors">دوره‌های آموزشی</button></li>
                <li><button onClick={() => setCurrentTab('chat')} className="hover:text-white transition-colors">چت‌بات مکالمه هوشمند</button></li>
                <li><button onClick={() => setCurrentTab('leitner')} className="hover:text-white transition-colors">جعبه لایتنر هوشمند</button></li>
                <li><button onClick={() => setCurrentTab('pricing')} className="hover:text-white transition-colors">پلن‌های اشتراک</button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-3 text-sm">پشتیبانی و راهنمایی</h4>
              <ul className="space-y-2 text-sm text-white/80">
                <li><span className="hover:text-white transition-colors cursor-pointer">سوالات متداول والدین</span></li>
                <li><span className="hover:text-white transition-colors cursor-pointer">راهنمای سیستم لایتنر</span></li>
                <li><span className="hover:text-white transition-colors cursor-pointer">قوانین حریم خصوصی</span></li>
                <li><span className="hover:text-white transition-colors cursor-pointer">تماس با پشتیبانی</span></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-3 text-sm">نمادها و اعتماد</h4>
              <p className="text-xs text-white/80 leading-relaxed mb-3">
                دارای مجوز رسمی از مرکز توسعه فناوری‌های آموزشی و همراهی مربیان برتر زبان.
              </p>
              <div className="inline-block px-3 py-1.5 bg-white/10 rounded-lg text-xs font-medium text-white border border-white/20">
                ⭐ امتیاز ۴.۹ از ۵ در رضایت والدین
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/75">
            <p>© تمامی حقوق برای پلتفرم T.key محفوظ است. طراحی شده برای یادگیری مدرن.</p>
            <div className="flex items-center gap-4">
              <span className="hover:text-white cursor-pointer">حریم خصوصی</span>
              <span>•</span>
              <span className="hover:text-white cursor-pointer">شرایط استفاده</span>
              <span>•</span>
              <span className="hover:text-white cursor-pointer">ارتباط با ما</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
