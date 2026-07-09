import mongoose, { Schema, Document, Types } from "mongoose";

export interface SessionDocument extends Document {
    userId: Types.ObjectId;
    bookId: Types.ObjectId;
    bookTitle: string;
    durationMinutes: number;
    pagesRead?: number;
    date: Date;
}

const SessionSchema = new Schema<SessionDocument>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
        bookId: { type: Schema.Types.ObjectId, ref: "Book", required: true, index: true },
        bookTitle: { type: String, required: true },
        durationMinutes: { type: Number, required: true, min: 0 },
        pagesRead: { type: Number, min: 0 },
        date: { type: Date, required: true, default: Date.now },
    },
    { timestamps: true }
);

export default mongoose.models.Session ??
  mongoose.model<SessionDocument>("Session", SessionSchema);
