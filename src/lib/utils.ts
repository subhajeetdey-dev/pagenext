import {type ClassValue, clsx } from "clsx";
import {twMerge} from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

function localDayKey(d: Date): string {
    const year = d.getFullYear();
    const month = String(d.getMonth()+1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`
}

export function formatMinutes(total: number): string {
    if(!total || total < 0) return "0m";
    const hour = Math.floor(total/60);
    const minutes = Math.floor(total % 60);
    if(hour == 0) return `${minutes}m`;
    if(minutes==0) return `${hour}h`;
    return `${hour}h ${minutes}m`;
}

export function formatDate(date: string | Date): string {
    const d = typeof date === "string" ? new Date(date) : date;
    if(!isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-US", {
        month: 'short',
        day: "numeric",
        year: "numeric",
    });
}

export function readingProgress(pagesRead: number, totalPages: number): number {
    if(!totalPages || totalPages <= 0) return 0;
    return Math.min(100, Math.max(0, Math.round((pagesRead / totalPages) * 100)));
}

export function calcStreak(sessionDates: (string | Date)[]): number {
    if(!sessionDates.length) return 0;

    const days = new Set(
        sessionDates.map((d) => localDayKey(typeof d === "string" ? new Date(d): d))
    );

    const cursor = new Date();

    if(!days.has(localDayKey(cursor))) {
        cursor.setDate(cursor.getDate() - 1);
        if(!days.has(localDayKey(cursor))) return 0;
    }

    let streak = 0;
    while(days.has(localDayKey(cursor))) {
        streak+=1
        cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
}