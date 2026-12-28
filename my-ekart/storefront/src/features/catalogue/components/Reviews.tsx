import { getReviews } from '@/features/catalogue/server/catalog';

const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' });

/** Cached for an hour: part of the static shell, refreshed in the background. */
export async function Reviews({ slug }: { slug: string }) {
  const reviews = await getReviews(slug);
  return (
    <section aria-labelledby="reviews" className="flex flex-col gap-4">
      <h2 id="reviews" className="text-xl font-semibold">
        Customer reviews
      </h2>
      <ul className="flex flex-col gap-3">
        {reviews.map((review) => (
          <li key={review.id} className="rounded-card border border-line bg-surface p-4">
            <p className="flex items-center gap-2">
              <span className="rounded bg-positive px-1.5 text-xs font-semibold leading-5 text-white">
                {review.rating} <span aria-hidden="true">★</span>
                <span className="sr-only">out of 5</span>
              </span>
              <span className="font-medium">{review.title}</span>
            </p>
            <p className="mt-2 text-sm">{review.body}</p>
            <p className="mt-2 text-xs text-fg-muted">
              {review.author} ·{' '}
              <time dateTime={review.createdAt}>{date.format(new Date(review.createdAt))}</time>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
