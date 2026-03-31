"use client";

import { create } from "zustand";
import type { NewsArticle } from "@/types";

interface NewsStore {
  activeCategory: string;
  articles: NewsArticle[];
  setActiveCategory: (category: string) => void;
  setArticles: (articles: NewsArticle[]) => void;
}

export const useNewsStore = create<NewsStore>((set) => ({
  activeCategory: "todos",
  articles: [],
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  setArticles: (articles) => set({ articles }),
}));
