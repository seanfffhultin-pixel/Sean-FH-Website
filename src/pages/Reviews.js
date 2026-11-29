import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useReviews from "../data/useReviews";
import { getVideoDetailsByIds } from "../data/youtube";
import ImageWatermark from "../components/ImageWatermark";
import ShareButton from "../components/ShareButton";


/* ---------------------- */
/* COMPONENT */
/* ---------------------- */

export default function Reviews() {
  const { reviews } = useReviews();
  const [videoOpen, setVideoOpen] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState(null);
  const [videoDetails, setVideoDetails] = useState({});

  useEffect(() => {
    let active = true;
    const updateDetails = () => getVideoDetailsByIds(reviews.map((review) => review.videoID)).then((details) => {
      if (active) setVideoDetails(details);
    });
    updateDetails();
    const timer = window.setInterval(updateDetails, 15 * 60 * 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [reviews]);

  const handleVideoClick = (videoId) => {
    setSelectedVideoId(videoId);
    setVideoOpen(true);
  };

  return (
    <section className="reviews-page">
      <div className="reviews-header">
        <h2 className="reviews-title page-title">Flight Reviews</h2>
        <p className="reviews-subtitle">
          My written airline & flight reviews. ...More coming soon!
        </p>
      </div>

      <div className="reviews-grid">
        {reviews.map((review, index) => {
          const maxPreviewChars = 260;
          const hasCustomContent = Array.isArray(review.content) && review.content.length > 0;
          const cardStory = hasCustomContent ? (review.cardBlurb || "").trim() : (review.story || "").trim();
          const cardImage = review.images?.[0] || review.content?.find((block) => block.type === "image" || block.type === "split")?.src || review.content?.find((block) => block.type === "imageRow")?.images?.[0]?.src;
          const isLong = cardStory.length > maxPreviewChars;
          const previewText = isLong
            ? `${cardStory.slice(0, maxPreviewChars).trim()}...`
            : cardStory;

          return (
          <div className={`review-card${hasCustomContent ? " review-card--story" : " review-card--quick"}`} key={index}>
            {review.slug && <ShareButton title={review.title} text={`Flight review: ${review.title}${review.route ? ` · ${review.route}` : ""}`} url={`/review-pages/${review.slug}`} label={`Share ${review.title}`} iconOnly className="review-card-share" />}
            <span className={`review-format-badge${hasCustomContent ? " review-format-badge--story" : ""}`}>
              {hasCustomContent ? "Blog review" : "Quick review"}
            </span>
            <div className="review-content">

              {/* TITLE */}
              <div className="review-title-row">
                <div className="review-title-left">
                  {review.logo && (
                    <img
                      src={review.logo}
                      alt="Airline logo"
                      className="airline-logo"
                    />
                  )}
                  <h2 className="review-title">
                    {review.slug ? (
                      <Link
                        to={`/review-pages/${review.slug}`}
                        className="review-title-link"
                      >
                        {review.title}
                      </Link>
                    ) : (
                      review.title
                    )}
                  </h2>
                </div>

                <div className="review-buttons-group">
                  {review.videoID && (
                    <div className="review-video-action">
                      <button
                        onClick={() => handleVideoClick(review.videoID)}
                        className="btn review-video-btn"
                        title="Watch video"
                      >
                        ▶ Watch Video
                      </button>
                      <small className="review-video-views">
                        {Number.isFinite(videoDetails[review.videoID]?.viewCount)
                          ? `${new Intl.NumberFormat().format(videoDetails[review.videoID].viewCount)} views`
                          : "Views unavailable"}
                      </small>
                    </div>
                  )}
                  {review.slug && (
                    <Link
                      to={`/review-pages/${review.slug}`}
                      className="btn review-card-link"
                    >
                      Read full review
                    </Link>
                  )}
                </div>
              </div>

              {/* ROUTE */}
              <div className="review-route">{review.route}</div>

              {/* RATING */}
              <div className="review-rating">
                {"⭐".repeat(review.rating)}
                {"☆".repeat(5 - review.rating)}
                <span className="rating-number"> {review.rating}/5</span>
              </div>

              {/* DIVIDER */}
              <div className="review-divider"></div>

              {/* DETAILS */}
              <div className="review-details">
                <div><strong>Aircraft:</strong> {review.aircraft}</div>
                <div><strong>Flight Time:</strong> {review.flightTime}</div>
                <div><strong>Seat:</strong> {review.seat}</div>
                <div><strong>Date:</strong> {review.date}</div>
              </div>

              {/* STORY */}
              {cardStory && <div className={`review-story${isLong ? " review-story-preview" : ""}${hasCustomContent && review.cardBlurb ? " review-story--card-blurb" : ""}`}>
                <p>
                  <span className="review-story-text">{previewText}</span>
                  {isLong && review.slug && <Link to={`/review-pages/${review.slug}`} className="review-read-more"> read more...</Link>}
                </p>
              </div>}

              {/* GALLERY (single preview image) */}
              {cardImage && (
                <div className={`review-gallery review-gallery--compact${hasCustomContent && review.cardBlurb ? " review-gallery--card-blurb" : ""}`}>
                  <ImageWatermark className="watermarked-image--block"><img src={cardImage} alt="Flight" /></ImageWatermark>
                </div>
              )}

            </div>
          </div>
          );
        })}
      </div>

      {/* VIDEO MODAL */}
      {videoOpen && selectedVideoId && (
        <div className="featured-modal home-video-modal" onClick={() => setVideoOpen(false)}>
          <div className="featured-modal-content" onClick={(e) => e.stopPropagation()}>
            <iframe
              width="100%"
              height="500px"
              src={`https://www.youtube.com/embed/${selectedVideoId}`}
              title={videoDetails[selectedVideoId]?.title || "Review video"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </section>
  );
}
