"use client";
import Image from "next/image";
import Link from "next/link";
import {
  BookOpenText,
  CircleCheck,
  Flame,
  Clock,
  ChevronRight,
  ArrowRight,
  BookOpen,
} from "lucide-react";
import { formatDate, readingProgress } from "@/lib/utils";
import type { IBook, ISession } from "@/types";
import React from "react";

interface Stats {
  booksReading: number;
  booksFinished: number;
  totalBooks: number;
  streak: number;
  totalMinutesFormatted: string;
}

interface Props {
  stats: Stats;
  currentlyReading: IBook[];
  recentSessions: ISession[];
  userName: string;
}

function StatCard({
  icon: Icon,
  label,
  value,
  color = "text-gold",
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="mb-3 flex items-center gap-2 text-ink-faint text-xs font-medium uppercase tracking-wide">
        <Icon size={14} className={color} />
        {label}
      </div>
      <p className="text-3xl font-serif text-ink">{value}</p>
    </div>
  );
}

export default function DashboardClient({
  stats,
  currentlyReading,
  recentSessions,
  userName,
}: Props) {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl text-ink">
          {greeting}, {userName.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-sm text-ink-faint">
          Here`&apos;`s your reading snapshot for today.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          icon={BookOpenText}
          label="Reading"
          value={stats.booksReading}
          color="text-gold"
        />
        <StatCard
          icon={CircleCheck}
          label="Finished"
          value={stats.booksFinished}
          color="text-green-500"
        />
        <StatCard
          icon={Flame}
          label="Streak"
          value={`${stats.streak}d`}
          color="text-orange-400"
        />
        <StatCard
          icon={Clock}
          label="This Week"
          value={stats.totalMinutesFormatted}
          color="text-blue-400"
        />
      </div>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-lg text-ink">Currently Reading</h2>
          <Link
            href="/library"
            className="flex items-center gap-1 text-xs text-gold hover:underline"
          >
            View all <ChevronRight size={13} />
          </Link>
        </div>

        {currentlyReading.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-ink-faint">No books in progress.</p>
            <Link
              href="/library"
              className="mt-2 inline-block text-sm text-gold hover:underline"
            >
              Add one <ArrowRight size={13} />
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {currentlyReading.map((book) => {
              const pct = readingProgress(book.pagesRead, book.totalPages);
              return (
                <Link
                  key={book._id}
                  href={`/library?book=${book._id}`}
                  className="group flex gap-4 rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-sm"
                >
                  {book.cover ? (
                    <Image
                      src={book.cover}
                      alt={book.title}
                      width={56}
                      height={80}
                      className="h-20 w-14 shrink-0 rounded object-cover shadow"
                    />
                  ) : (
                    <div className="flex h-20 w-14 shrink-0 items-center justify-center rounded bg-cream text-2xl shadow">
                      <BookOpen />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-serif text-sm font-medium text-ink group-hover:text-gold transition-colors">
                      {book.title}
                    </p>
                    <p className="truncate text-xs text-ink-faint">
                      {book.author}
                    </p>
                    <div className="mt-3">
                      <div className="mb-1 flex justify-between text-xs text-ink-faint">
                        <span>{pct}%</span>
                        <span>
                          {book.pagesRead} / {book.totalPages} pp
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-cream">
                        <div
                          className="h-full rounded-full bg-gold transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-lg text-ink">Recent Session</h2>
          <Link
            href="/analytics"
            className="flex items-center gap-1 text-xs text-gold hover:underline"
          >
            Full analytics <ChevronRight size={13} />
          </Link>
        </div>

        {recentSessions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
            <p className="text-sm text-ink-faint">No sessions logged yet.</p>
            <Link
              href="/timer"
              className="mt-2 inline-block text-sm text-gold hover:underline"
            >
              Start the timer <ArrowRight size={13} />
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border rounded-xl border border-border bg-card shadow-sm">
            {recentSessions.map((s) => (
              <div
                key={s._id}
                className="flex items-center justify-between px-5 py-3"
              >
                <div>
                  <p className="text-sm text-ink">{s.bookTitle}</p>
                  <p className="text-xs text-ink-faint">{formatDate(s.date)}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gold">
                    {s.durationMinutes}m
                  </p>
                  {s.pagesRead ? (
                    <p className="text-xs text-ink-faint">{s.pagesRead}</p>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
