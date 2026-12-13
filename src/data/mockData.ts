import { Course, Lesson, VocabularyItem, SubscriptionPlan } from '../types';

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-1',
    title: 'مکالمه آسان با انیمیشن‌های روزمره (EUD)',
    description: 'یادگیری ساختارهای پرکاربرد انگلیسی از طریق سکانس‌های جذاب انیمیشنی و مکالمات طبیعی نوجوانان.',
    level: 'مبتدی',
    category: 'انیمیشن و فیلم',
    image: '/__l5e/assets-v1/459d47c5-f16d-4fab-a010-5ab0d6e5f8eb/prototype-education.jpg',
    lessonsCount: 8,
    durationMinutes: 120,
    rating: 4.9,
    enrolledCount: 1420
  },
  {
    id: 'course-2',
    title: 'سفر به شهر انگلیسی: مکالمه بدون استرس',
    description: 'آمادگی کامل برای گفت‌وگو در کافه، فرودگاه، خرید و ارتباط با دوستان بین‌المللی بدون هیچ استرسی.',
    level: 'مبتدی',
    category: 'مکالمه روزمره',
    image: '/__l5e/assets-v1/459d47c5-f16d-4fab-a010-5ab0d6e5f8eb/prototype-education.jpg',
    lessonsCount: 10,
    durationMinutes: 150,
    rating: 4.8,
    enrolledCount: 980
  },
  {
    id: 'course-3',
    title: 'ماجراجویی در طبیعت و تکنولوژی',
    description: 'واژگان پیشرفته و اصطلاحات کلیدی دنیای فناوری، گجت‌ها و سفرهای ماجراجویانه.',
    level: 'متوسط',
    category: 'مفاهیم پایه',
    image: '/__l5e/assets-v1/459d47c5-f16d-4fab-a010-5ab0d6e5f8eb/prototype-education.jpg',
    lessonsCount: 6,
    durationMinutes: 90,
    rating: 4.9,
    enrolledCount: 750
  },
  {
    id: 'course-4',
    title: 'داستان‌های تعاملی و معماهای زبان',
    description: 'حل معماهای جذاب انگلیسی و پیشبرد داستان براساس انتخاب‌های خودتان.',
    level: 'پیشرفته',
    category: 'داستان‌های تعاملی',
    image: '/__l5e/assets-v1/459d47c5-f16d-4fab-a010-5ab0d6e5f8eb/prototype-education.jpg',
    lessonsCount: 12,
    durationMinutes: 200,
    rating: 5.0,
    enrolledCount: 1120
  }
];

export const INITIAL_LESSONS: Lesson[] = [
  {
    id: 'lesson-1',
    courseId: 'course-1',
    title: 'درس ۱: احوال‌پرسی و شروع دوستی در کافه',
    duration: '۱۲ دقیقه',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    summary: 'در این درس یاد می‌گیرید چطور با دوستان جدید سلام و احوال‌پرسی کنید و نوشیدنی سفارش دهید.',
    eudTranscript: [
      { startTime: 0, endTime: 4, enText: 'Hey Alex! Long time no see. How are things?', faText: 'هی الکس! خیلی وقته ندیدمت. اوضاع چطوره؟', keyVocabulary: 'Long time no see (خیلی وقته ندیدمت)' },
      { startTime: 5, endTime: 9, enText: 'Hi Sarah! I am doing great. Just grabbing some iced coffee before class.', faText: 'سلام سارا! عالی هستم. دارم قبل از کلاس کمی قهوه سرد می‌گیرم.', keyVocabulary: 'Grabbing (تهیه کردن سریع)' },
      { startTime: 10, endTime: 15, enText: 'That sounds awesome! Mind if I join you for a moment?', faText: 'عالی به نظر می‌رسه! اشکالی نداره لحظه‌ای باهاتون باشم؟', keyVocabulary: 'Mind if I join (اشکالی نداره ملحق بشم)' }
    ],
    quiz: [
      {
        question: 'عبارت "Long time no see" چه زمانی استفاده می‌شود؟',
        options: ['هنگام خداحافظی در شب', 'وقتی مدت‌هاست کسی را ندیده‌ایم', 'زمان عذرخواهی برای تاخیر', 'هنگام سفارش غذا'],
        correctIndex: 1,
        explanation: 'این عبارت دوستانه برای ابراز خوشحالی از دیدار مجدد فردی پس از مدت‌ها دوری است.'
      },
      {
        question: 'معنی عبارت "Grabbing some coffee" چیست؟',
        options: ['دزدیدن قهوه', 'ریختن قهوه روی زمین', 'تهیه کردن یا خریدن سریع قهوه', 'نوشیدن قهوه تلخ'],
        correctIndex: 2,
        explanation: 'در زبان عامیانه عبارت grab یعنی سریع چیزی را تهیه کردن یا خریدن.'
      }
    ]
  },
  {
    id: 'lesson-2',
    courseId: 'course-1',
    title: 'درس ۲: برنامه‌ریزی برای آخر هفته و پیشنهاد تفریح',
    duration: '۱۵ دقیقه',
    videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    summary: 'چگونه برای آخر هفته برنامه‌ریزی کنیم و به پیشنهادهای دوستان پاسخ مثبت یا منفی بدهیم.',
    eudTranscript: [
      { startTime: 0, endTime: 5, enText: 'What are your plans for the upcoming weekend, Leo?', faText: 'برنامه‌هات برای آخر هفته پیش‌رو چیه، لئو؟', keyVocabulary: 'Upcoming weekend (آخر هفته پیش‌رو)' },
      { startTime: 6, endTime: 12, enText: 'I was thinking about visiting the new gaming arcade downtown.', faText: 'داشتم به رفتن به آرکید بازی جدید در مرکز شهر فکر می‌کردم.', keyVocabulary: 'Gaming arcade (مرکز بازی‌های ویدیویی)' }
    ],
    quiz: [
      {
        question: 'معنی "upcoming weekend" چیست؟',
        options: ['آخر هفته گذشته', 'آخر هفته پیش‌رو', 'روزهای وسط هفته', 'تعطیلات سال نو'],
        correctIndex: 1,
        explanation: 'Upcoming به معنی رو به جلو و پیش‌رو است.'
      }
    ]
  }
];

export const INITIAL_VOCABULARY: VocabularyItem[] = [
  {
    id: 'vocab-1',
    term: 'Breathtaking',
    meaning: 'خیره‌کننده، نفس‌گیر',
    pronunciation: '/ˈbreθˌteɪkɪŋ/',
    example: 'The view from the top of the mountain was breathtaking.',
    boxLevel: 2,
    nextReviewDate: '2025-03-10'
  },
  {
    id: 'vocab-2',
    term: 'Curious',
    meaning: 'کنجکاو، جویای دانستن',
    pronunciation: '/ˈkjʊər.i.əs/',
    example: 'Teenagers are naturally curious about the world.',
    boxLevel: 3,
    nextReviewDate: '2025-03-12'
  },
  {
    id: 'vocab-3',
    term: 'Improvement',
    meaning: 'پیشرفت، بهبود',
    pronunciation: '/ɪmˈpruv.mənt/',
    example: 'I noticed a huge improvement in my speaking fluency.',
    boxLevel: 1,
    nextReviewDate: '2025-03-08'
  },
  {
    id: 'vocab-4',
    term: 'Achievement',
    meaning: 'دستاورد، موفقیت',
    pronunciation: '/əˈtʃiv.mənt/',
    example: 'Completing this course is a great achievement!',
    boxLevel: 4,
    nextReviewDate: '2025-03-15'
  }
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan-bronze',
    name: 'پلن برنزی نوجوان',
    priceAmount: 159000,
    currency: 'تومان',
    period: '۱ ماهه',
    features: [
      'دسترسی به تمام دوره‌های سطح مبتدی EUD',
      'سیستم لایتنر هوشمند لغات',
      '۵۰ دقیقه چت‌بات مکالمه ماهانه',
      'پشتیبانی آموزشی'
    ],
    popular: false
  },
  {
    id: 'plan-silver',
    name: 'پلن نقره‌ای پیشرفته',
    priceAmount: 299000,
    currency: 'تومان',
    period: '۳ ماهه',
    features: [
      'دسترسی نامحدود به تمامی دوره‌ها و ویدیوها',
      'مکالمه نامحدود با چت‌بات هوشمند صوتی',
      'گزارش پیشرفت هفتگی برای والدین',
      'گواهی پایان دوره رسمی T.key'
    ],
    popular: true
  },
  {
    id: 'plan-gold',
    name: 'پلن طلایی VIP',
    priceAmount: 599000,
    currency: 'تومان',
    period: 'سالیانه',
    features: [
      'تمامی امکانات پلن نقره‌ای بدون محدودیت',
      'دسترسی ویژه به بخش آزمون‌های بین‌المللی',
      'مشاوره صوتی ماهانه با مربی تخصصی',
      'پشتیبانی اختصاصی VIP'
    ],
    popular: false
  }
];
