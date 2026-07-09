import mongoose, { Schema, Document, Types } from "mongoose";
import type { BookStatus } from "@/types";

export interface BookDocument extends Document {
    userId: Types.ObjectId;
    title: string;
    author: string;
    isbn?: string;
    cover?: string;
    genre?: string;
    tags: string[];
    totalPages: number;
    pagesRead: number;
    status: BookStatus;
    rating?: number;
    notes?: string;
    startDate?: Date;
    finishDate?: Date;
    collections: string[];
    quotes: string[];
}

const BookSchema = new Schema<BookDocument>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
        title: { type: String, required: true },
        author: { type: String, required: true },
        isbn: String,
        cover: String,
        genre: String,
        tags: { type: [String], default: [] },
        totalPages: { type: Number, default: 0, min: 0 },
        pagesRead: { type: Number, default: 0, min: 0 },
        status: {
            type: String,
            enum: ["reading", "finished", "paused", "dnf"],
            default: "reading",
        },
        rating: { type: Number, min: 0, max: 5 },
        notes: String,
        startDate: Date,
        finishDate: Date,
        collections: { type: [String], default: [] },
        quotes: { type: [String], default: [] },
    },
    { timestamps: true }
);

export default mongoose.models.Book ??
  mongoose.model<BookDocument>("Book", BookSchema);