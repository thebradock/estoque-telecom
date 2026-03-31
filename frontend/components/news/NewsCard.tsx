import type { NewsArticle } from "@/types";
import { formatDate } from "@/lib/utils";

interface NewsCardProps {
  article: NewsArticle;
}

export default function NewsCard({ article }: NewsCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition-colors hover:border-white/20">
      <div
        className={`h-44 bg-cover bg-center ${
          article.imageUrl ? "" : "bg-[#1a1d27]"
        }`}
        style={article.imageUrl ? { backgroundImage: `url(${article.imageUrl})` } : undefined}
        aria-label={article.title}
        role="img"
      />
      <div className="p-5">
        <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.2em]">
          <p className="text-[#3b82f6]">{article.category}</p>
          <p className="text-gray-500">{formatDate(article.publishedAt)}</p>
        </div>
        <h2 className="mt-3 text-xl font-semibold text-white">{article.title}</h2>
        <p className="mt-3 text-sm leading-6 text-gray-400">{article.summary}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-gray-500">{article.source}</span>
          <a
            href={`/noticia/${article.id}`}
            className="text-sm font-medium text-[#60a5fa] transition-colors hover:text-[#93c5fd]"
          >
            Ler mais
          </a>
        </div>
      </div>
    </article>
  );
}
