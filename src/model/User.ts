import mongoose, { Schema,Document } from "mongoose";

export interface UserDocument extends Document {
    name: string;
    email: string;
    password?: string;
    image?: string;
    collections: string[];
    readingGoal?: number;
    dailyGoalMinutes? : number;
    remainderEnabled? : boolean;
    reminderTime?: string;  
}

const UserSchema = new Schema<UserDocument>(
    {
        name: {type: String, required: true},
        email: {type: String, required: true, unique: true, lowercase: true},
        password: {type: String, select: false},
        image: String,
        collections: {type: [String], default: ["Favourites"]},
        readingGoal: {type: Number, default: 12},
        dailyGoalMinutes: {type: Number, default: 30},
        remainderEnabled: {type: Boolean, default: false},
        reminderTime: {type: String, default: "20:00"}
    },
    {timestamps: true}
);

export default mongoose.models.User ??
  mongoose.model<UserDocument>("User", UserSchema);