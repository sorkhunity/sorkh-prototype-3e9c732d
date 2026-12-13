export interface Course {
  id: string;
  title: string;
  description: string;
  level: 'مبتدی' | 'متوسط' | 'پیشرفته';
  category: 'مکالمه روزمره' | 'انیمیشن و فیلم' | 'مفاهیم پایه' | 'داستان‌های تعاملی';
  image: string;
  lessonsCount: number;
  durationMinutes: number;
  rating: number;
  enrolledCount: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  duration: string;
  videoUrl?: string;
  eudTranscript: {
    startTime: number;
    endTime: number;
    enText: string;
    faText: string;
    keyVocabulary: string;
  }[];
  summary: string;
  quiz: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  }[];
}

export interface VocabularyItem {
  id: string;
  term: string;
  meaning: string;
  pronunciation: string;
  example: string;
  boxLevel: number; // 1 to 5 in Leitner system
  nextReviewDate: string;
  userId?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  audioDuration?: string;
  translation?: string;
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  priceAmount: number;
  currency: string;
  period: string;
  features: string[];
  popular?: boolean;
}

export interface PurchaseRequest {
  id: string;
  planId: string;
  planName: string;
  amount: number;
  currency: string;
  status: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  userName?: string;
  userEmail?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'member';
  status: 'active' | 'suspended';
  profile: {
    learningGoal?: string;
    englishLevel?: string;
    ageGroup?: string;
  };
  streakDays: number;
  xpPoints: number;
  completedLessons: string[];
  created_at?: string;
}
