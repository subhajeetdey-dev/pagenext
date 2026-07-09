export type BookStatus = "reading" | "finished" | "paused" | "dnf";

export interface IBook {
  _id: string;
  userId: string;
  title: string;
  author: string;
  isbn?: string;
  cover?: string;
  genre?: string;
  tags?: string[];
  totalPages: number;
  pagesRead: number;
  status: BookStatus;
  rating?: number;
  notes?: string;
  startDate?: string;
  finishDate?: string;
  collections?: string[];
  quotes?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Quote {
  _id: string;
  text: string;
  page?: number;
  createdAt: string;
}

export interface ISession {
  _id: string;
  userId: string;
  bookId: string;
  bookTitle: string;
  durationMinutes: number;
  pagesRead?: number;
  date: string;
  createdAt: string;
}

export interface WishlistItem {
  _id: string;
  userId: string;
  title: string;
  author?: string;
  cover?: string;
  isbn?: string;
  note?: string;
  priority: "low" | "medium" | "high";
  createdAt: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  image: string;
  collections: string[];
  readingGoal?: number;
  dailyGoalMinutes?: number;
  reminderEnabled?: boolean;
  reminderTime?: string;
  createdAt: string;
}

export interface Goal {
    _id: string;
    userId: string;
    year: number;
    targetBooks: number;
    targetMinutes: number;
}

export interface AnalyticsData {
    booksRead: number;
    pagesRead: number;
    totalMinutes: number;
    streak: number;
    longestStreak: number;
    avgSessionMinutes: number;
    genreBreakdown: {genre: string; count: number}[];
    monthlyBooks: {month: string; count: number}[];
    monthlyMinutes: {month: string; minutes: number}[];
    recentSession: ISession[];
}

export interface GoogleBookResult {
    title: string;
    author: string;
    cover? :string;
    isbn? : string;
    totalPages? : number;
    genre? : string;
    description? : string
}