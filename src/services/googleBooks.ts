import type { GoogleBookResult } from "@/types";

const API = "https://www.googleapis.com/books/v1/volumes";

interface GoogleVolume{
    volumeInfo? : {
        title?: string;
        authors?: string[];
        pageCount?: number;
        categories?: string[];
        description?: string;
        imageLinks?: {thumbnail?: string; smallThumbnail?: string};
        industryIdentifiers?: {type:string; identifier: string}[];
    }
}

function extractIsbn(vol: GoogleVolume):string | undefined {
    const ids = vol.volumeInfo?.industryIdentifiers ?? [];
    const isbn13 = ids.find((i) => i.type === "ISBN_13");
    const isbn10 = ids.find((i) => i.type === "ISBN_10");
    return isbn13?.identifier ?? isbn10?.identifier;
}

function cleanCover(url?:string):string | undefined {
    if(!url) return undefined;
    return url.replace("http://", "https://").replace("&zoom=1", "&zoom=2");
}

function mapVolume(vol: GoogleVolume):GoogleBookResult {
    const info = vol.volumeInfo ?? {};
    return{
        title: info.title ?? "Untitled",
        author: info.authors?.join(", ") ?? "Unknown author",
        cover: cleanCover(info.imageLinks?.thumbnail ?? info.imageLinks?.smallThumbnail),
        isbn: extractIsbn(vol),
        totalPages: info.pageCount && info.pageCount > 0 ? info.pageCount: undefined,
        genre: info.categories?.[0],
        description: info.description,
    };
}

export async function searchBooks(query:string, max = 8): Promise<GoogleBookResult[]> {
    const q = query.trim();
    if(!q) return [];

    const url =  `${API}?q=${encodeURIComponent(q)}&maxResults=${max}&printType=books`;

    try {
        const res = await fetch(url, {next: {revalidate: 60 * 60}});
        if(!res.ok) return [];
        const data = (await res.json()) as {items?: GoogleVolume[]};
        return (data.items ?? []).map(mapVolume);
    } catch (error) {
        console.error("Google Books search failed:", error)
        return[];
    }
}

export async function lookupByIsbn(isbn: string): Promise<GoogleBookResult | null> {
    const clean = isbn.replace(/[\s-]/g, "");
    if(!clean) return null;

    const url = `${API}?q=isbn:${encodeURIComponent(clean)}&printType=books`;

    try {
        const res = await fetch(url, {next: {revalidate: 60 * 60 * 24}});
        if(!res.ok) return null;
        const data = (await res.json()) as {items?: GoogleVolume[]};
        const items = data.items ?? [];
        if (items.length === 0) return null;
        return mapVolume(items[0]);
    } catch (error) {
        console.error("Google Books ISBN lookup failed:", error);
        return null;
    }
}