"use client";

import { useState, useEffect, useCallback } from "react";
import type { IBook, BookStatus } from "@/types";
import { toast } from "sonner";

interface UseBooksReturn {
  books: IBook[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  createBook: (data: Partial<IBook>) => Promise<IBook | null>;
  updateBook: (id: string, data: Partial<IBook>) => Promise<IBook | null>;
  deleteBook: (id: string) => Promise<boolean>;
}

interface FetchOptions {
  status?: BookStatus;
  q?: string;
  collection?: string;
}

export function useBooks(opt: FetchOptions = {}): UseBooksReturn {
  const [books, setBooks] = useState<IBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buildUrl = useCallback(() => {
    const params = new URLSearchParams();
    if (opt.status) params.set("status", opt.status);
    if (opt.q) params.set("q", opt.q);
    if (opt.collection) params.set("collection", opt.collection);
    const qs = params.toString();
    return `/api/books${qs ? `?${qs}` : ""}`;
  }, [opt.status, opt.q, opt.collection]);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(buildUrl());
      if (!res.ok) throw new Error("Failed to load books");
      const data: IBook[] = await res.json();
      setBooks(data);
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Unknown error";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [buildUrl]);

  useEffect(() => {
    fetchBooks();
  }, [fetchBooks]);

  const createBook = useCallback(async (data: Partial<IBook>): Promise<IBook | null> => {
    const tempId = `temp-${Date.now()}`;
    const optimistic: IBook = {
        _id: tempId,
        userId: "",
        title: data.title ?? "",
        author: data.author ?? "",
        totalPages: data.totalPages ?? 0,
        pagesRead: data.pagesRead ?? 0,
        status: data.status ?? "reading",
        tags: data.tags ?? [],
        collections: data.collections ?? [],
        quotes: data.quotes ?? [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...data,
    };

    setBooks((prev) => [optimistic, ...prev]);

    try {
        const res = await fetch("/api/books", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(data),
        });
        if(!res.ok){
            const error = await res.json();
            throw new Error(error.error ?? "Failed to create book");
        }
        const created: IBook = await res.json();
        setBooks((prev) => prev.map((b) => (b._id === tempId ? created: b)));
        return created;
    } catch (error) {
        setBooks((prev) => prev.filter((b) => b._id !== tempId));
        const msg = error instanceof Error ? error.message: "Failed to create book";
        toast.error(msg);
        return null;
    }
  }, []);

  const updateBook = useCallback(
    async (id: string, data: Partial<IBook>): Promise<IBook | null> => {
        const prev = books.find((b) => b._id === id);
        setBooks((all) => all.map((b) => (b._id === id ? {...b, ...data}: b)));

        try {
            const res = await fetch(`/api/books/${id}`, {
                method: "PATCH",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(data),
            });
            if(!res.ok) {
                const error = await res.json();
                throw new Error(error.error ?? "Failed to update book");
            }

            const updated: IBook = await res.json();
            setBooks((all) => all.map((b) => (b._id === id ? updated: b)));
            return updated;
        } catch (error) {
            if(prev) setBooks((all) => all.map((b) => (b._id === id ? prev : b)));
            const msg = error instanceof Error ? error.message: "Failed to update book";
            toast.error(msg);
            return null;
        }
    },
    [books]
  );

  const deleteBook = useCallback(async (id:string): Promise<boolean> => {
    const prev = books.find((b) => b._id === id);
    setBooks((all) => all.filter((b) => b._id !== id));

    try {
        const res = await fetch(`/api/books/${id}`, {method: "DELETE"});
        if(!res.ok) throw new Error("Failed to delete book");
        return true;
    } catch (error) {
        if(prev) setBooks((all) => [prev, ...all]);
        const msg = error instanceof Error ? error.message : "Failed to delete book";
        toast.error(msg);
        return false;
    }
  },[books]);

  return {books, loading, error, refetch: fetchBooks, createBook, updateBook, deleteBook};
}
