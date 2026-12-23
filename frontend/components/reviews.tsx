import { Avatar } from "@/components/ui/avatar";
import { Stars } from "@/components/ui/stars";
import { date } from "@/lib/format";
import type { Reviews } from "@/types/api";

export function ReviewList({ reviews, title }: { reviews: Reviews; title: string }) {
  return (
    <section>
      <h2 className="section-title">{title}</h2>
      {reviews.total === 0 ? (
        <p className="mt-3">No reviews yet. Only people who paid or finished a visit can write one.</p>
      ) : (
        <>
          <p className="mt-3 flex items-center gap-3">
            <span className="text-4xl font-bold leading-none text-ink">{reviews.average_rating.toFixed(1)}</span>
            <span className="flex flex-col">
              <Stars value={reviews.average_rating} />
              <span className="text-sm text-muted">
                from {reviews.total} {reviews.total === 1 ? "person" : "people"}
              </span>
            </span>
          </p>
          <ul className="mt-5 divide-y divide-line border-t border-line">
            {reviews.reviews.slice(0, 6).map((review) => (
              <li key={review.id} className="flex gap-3.5 py-4">
                <Avatar name={review.reviewer ?? "?"} />
                <div className="min-w-0">
                  <p className="flex flex-wrap items-center gap-x-3">
                    <span className="font-semibold text-ink">{review.reviewer ?? "Former member"}</span>
                    <Stars value={review.rating} />
                    <span className="text-sm text-muted">{date(review.created_at)}</span>
                  </p>
                  {review.comment && <p className="mt-1 break-words">{review.comment}</p>}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
