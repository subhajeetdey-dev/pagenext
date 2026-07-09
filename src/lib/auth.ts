import {NextAuthOptions} from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import GithubProvider from 'next-auth/providers/github';
import bcrypt from "bcryptjs";
import {connectDB} from "./mongodb";
import User from "@/model/User";

export const authOptions: NextAuthOptions = {
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID ?? "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        }),
        GithubProvider({
            clientId: process.env.GITHUB_CLIENT_ID ?? "",
            clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
        }),
        CredentialsProvider({
            name: "credentials",
            credentials: {
                email: {label: "Email", type: "email"},
                password: {label: "Password", type: "password"}
            },
            async authorize(credentials){
                if(!credentials?.email || !credentials.password) return null;
                await connectDB();
                const user = await User.findOne({email: credentials.email}).select("+password");
                if(!user || !user.password) return null;
                const isValid = await bcrypt.compare(credentials.password, user.password);
                if(!isValid) return null;
                return {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    image: user.image,
                };
            },
        }),
    ],
    callbacks: {
        async signIn({ user, account }){
            if(account?.provider !== "credentials"){
                await connectDB();
                const existing = await User.findOne({ email: user.email})
                if(!existing) {
                    await User.create({
                        name: user.name,
                        email: user.email,
                        image: user.image,
                        collections: ["Favourites"] 
                    });
                }
            }
            return true;
        },
        async jwt({token, user}) {
            if(user) {
                await connectDB();
                const dbUser = await User.findOne({ email: user.email})
                token.id = dbUser?._id.toString();
            }
            return token;
        },
        async session({ session, token }) {
            if(session.user){
                (session.user as {id?: string}).id = token.id as string;
            }
            return session;
        },
    },
    pages: {
        signIn: "/auth/signin",
        error: "/auth/error",
    },
    session: {strategy: "jwt"},
    secret: process.env.NEXTAUTH_SECRET,
}