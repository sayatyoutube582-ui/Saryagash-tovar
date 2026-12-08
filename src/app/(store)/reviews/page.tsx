import type { Metadata } from "next";
import { Star } from "lucide-react";
import { getT } from "@/lib/i18n/server";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Пікірлер / Отзывы" };

export default async function ReviewsPage() {
  const { t } = await getT();
  const reviews = await prisma.review.findMany({ where: { isPublished: true }, orderBy: { createdAt: "desc" } });
  return (
    <div className="container-x max-w-4xl py-12">
      <h1 className="heading mb-8 text-3xl font-semibold sm:text-4xl">{t.pages.reviewsTitle}</h1>
      {reviews.length === 0 ? (
        <div className="card p-10 text-center text-muted">{t.pages.reviewsEmpty}</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {reviews.map((r) => (
            <figure key={r.id} className="card p-6">
              {r.rating && (
                <div className="mb-3 flex gap-0.5 text-gold-500" aria-label={`${r.rating}/5`}>
                  {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4" fill={i < r.rating! ? "currentColor" : "none"} />)}
                </div>
              )}
              <blockquote className="whitespace-pre-line text-sm leading-relaxed">“{r.text}”</blockquote>
              <figcaption className="mt-4 flex justify-between text-sm text-muted"><b>{r.authorName}</b><span>{formatDate(r.createdAt)}</span></figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
