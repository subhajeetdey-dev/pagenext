import { getServerSession } from "next-auth";
import {redirect} from "next/navigation";
import {authOptions} from "@/lib/auth";
import {connectDB} from "@/lib/mongodb";
import Book from "@/model/Book";
import Session from "@/model/Session";
import AppShell from "@/components/layout/AppShell";
import DashboardClient from "./DashboardClient";
import { calcStreak, formatMinutes } from "@/lib/utils";
import type { IBook, ISession } from "@/types";

export default async function DashboardPage() {
    const session = await getServerSession(authOptions);
    if(!session?.user) redirect("/auth/signin");

    const userId = (session.user as {id: string}).id;

    await connectDB();

    const [books, recentSessions] = await Promise.all([
        Book.find({ userId }).sort({ updatedAt: -1 }).lean(),
        Session.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean()
    ]);

    const allSessions = await Session.find({ userId }).select("createdAt").lean();

    const currentlyReading = books.filter((b) => b.status === "reading");
    const finishedBooks = books.filter((b) => b.status === "finished");
    const totalMinutes = recentSessions.reduce(
        (sum, s) => sum + (s.durationMinutes ?? 0),
        0
    );

    const streak = calcStreak(allSessions.map((s) => s.createdAt as Date));

    const stats = {
        booksReading: currentlyReading.length,
        booksFinished: finishedBooks.length,
        totalBooks: books.length,
        streak,
        totalMinutesFormatted: formatMinutes(totalMinutes),
    };

    return(
        <AppShell>
            <DashboardClient
            stats= {stats}
            currentlyReading= {JSON.parse(JSON.stringify(currentlyReading)) as IBook[]}
            recentSessions= {JSON.parse(JSON.stringify(recentSessions)) as ISession[]}
            userName = {session.user.name ?? "Reader"}
            />
        </AppShell>
    )
}