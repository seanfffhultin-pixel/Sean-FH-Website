import React from "react";
import { Link } from "react-router-dom";
import useReviews from "../data/useReviews";
import ImageWatermark from "./ImageWatermark";

export default function FeaturedReviews() {
  const { reviews } = useReviews();
  const featuredReviews = reviews.slice(0, 3).filter((review) => review.slug);

  return (
    <section className="home-reviews-section" aria-labelledby="home-reviews-title">
      <h2 id="home-reviews-title" className="section-title">Flight Reviews</h2>

      <div className="home-review-grid">
        {featuredReviews.map((review) => (
          <Link className="home-review-card" to={`/review-pages/${review.slug}`} key={review.slug}>
            {(review.images?.[0] || review.content?.find((block) => block.type === "image" || block.type === "split")?.src || review.content?.find((block) => block.type === "imageRow")?.images?.[0]?.src) && (
              <ImageWatermark className="watermarked-image--block"><img
                className="home-review-image"
                src={review.images?.[0] || review.content?.find((block) => block.type === "image" || block.type === "split")?.src || review.content?.find((block) => block.type === "imageRow")?.images?.[0]?.src}
                alt={`${review.title} flight`}
                loading="lazy"
              /></ImageWatermark>
            )}
            <div className="home-review-card-content">
              <div className="home-review-card-topline">
                {review.logo && <img src={review.logo} alt="" className="home-review-logo" />}
                <span>{review.date}</span>
              </div>
              <h3>{review.title}</h3>
              <p className="home-review-route">{review.route}</p>
              <div className="home-review-rating" aria-label={`Rated ${review.rating} out of 5`}>
                <span aria-hidden="true">{"⭐".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                <span>{review.rating}/5</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
      <Link to="/reviews" className="home-reviews-all">See all reviews →</Link>
    </section>
  );
}
