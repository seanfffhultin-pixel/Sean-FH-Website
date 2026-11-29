import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import useReviews from "../data/useReviews";
import { getVideoDetailsByIds } from "../data/youtube";
import CommentsSection from "../components/CommentsSection";
import ImageWatermark from "../components/ImageWatermark";
import { getPublicReviewRatings } from "../data/siteEditorApi";
import ShareButton from "../components/ShareButton";

function ReviewRatings({ ratings }) {
  const groups = [
    { title: "Airline", fields: [["airline", "Overall"], ["cabin", "Cabin"], ["seat", "Seat"], ["crew", "Crew"], ["food", "Food"], ["entertainment", "Entertainment"], ["service", "Service"]] },
    { title: "Airport", fields: [["departureAirport", "Departure airport"], ["arrivalAirport", "Arrival airport"], ["checkIn", "Check-in"], ["lounge", "Lounge"], ["security", "Security"], ["airportFacilities", "Facilities"]] },
  ];
  return (
    <section className="review-owner-ratings" aria-labelledby="review-owner-ratings-title">
      <div className="review-owner-ratings-heading"><h2 id="review-owner-ratings-title">My ratings</h2><span>Out of 10</span></div>
      <div className="review-rating-groups">{groups.map((group) => (
        <section className="review-rating-group" key={group.title} aria-label={`${group.title} ratings`}>
          <h3>{group.title}</h3>
          <dl>{group.fields.map(([key, label]) => {
            const score = ratings[key];
            const hasScore = Number.isInteger(score) && score >= 0 && score <= 10;
            return <div className="review-rating-row" key={key}><dt>{label}</dt><dd>
              <span className="rating-rectangles" aria-label={hasScore ? `${score} out of 10` : "Not rated yet"}>
                {Array.from({ length: 10 }, (_, index) => <i key={index} className={hasScore && index < score ? "is-filled" : ""} />)}
              </span>
              <b>{hasScore ? `${score}/10` : "—"}</b>
            </dd></div>;
          })}</dl>
        </section>
      ))}</div>
    </section>
  );
}

const cssDimension = (value) => {
  if (typeof value === "number") return `${value}%`;
  return value;
};

function youtubeVideoId(value = "") {
  const input = String(value).trim();
  if (!input) return "";
  try {
    const url = new URL(input);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || "";
    if (host.endsWith("youtube.com")) {
      const parts = url.pathname.split("/").filter(Boolean);
      return url.searchParams.get("v") || (["embed", "shorts", "live"].includes(parts[0]) ? parts[1] || "" : "");
    }
  } catch {
    return /^[\w-]{11}$/.test(input) ? input : "";
  }
  return /^[\w-]{11}$/.test(input) ? input : "";
}

const exposureStyle = (exposure) => {
  const value = Number(exposure);
  if (!Number.isFinite(value)) return undefined;
  return { filter: `brightness(${Math.min(200, Math.max(0, value))}%)` };
};

const reviewCoverImage = (item) => item.images?.[0]
  || (Array.isArray(item.content) ? item.content.find((block) => block.type === "image" || block.type === "split" || block.type === "imageRow")?.src || item.content.find((block) => block.type === "imageRow")?.images?.[0]?.src : null)
  || item.logo;

export default function Review() {
  const { reviewId } = useParams();
  const { reviews, loaded } = useReviews();
  const review = reviews.find((item) => item.slug === reviewId);
  const reviewIndex = reviews.findIndex((item) => item.slug === reviewId);
  const nextReview = reviewIndex > 0 ? reviews[reviewIndex - 1] : null;
  const previousReview = reviewIndex >= 0 && reviewIndex < reviews.length - 1 ? reviews[reviewIndex + 1] : null;
  const hasCustomContent = Array.isArray(review?.content) && review.content.length > 0;
  const reviewImages = useMemo(() => (
    hasCustomContent
      ? review.content
          .flatMap((block) => block.type === "imageRow"
            ? (block.images || []).slice(0, 5).map((image) => ({ src: image.src, alt: image.alt || "", exposure: image.exposure }))
            : (block.type === "image" || block.type === "split" ? [{ src: block.src, alt: block.alt || "", exposure: block.exposure }] : []))
      : (review?.images || []).map((src, index) => ({
          src,
          alt: `${review?.title || "Flight"} photo ${index + 1}`,
        }))
  ), [review, hasCustomContent]);
  const customImageIndices = useMemo(() => {
    const indices = new Map();
    if (hasCustomContent) {
      let imageCount = 0;
      review.content.forEach((block, index) => {
        if (block.type === "image" || block.type === "split") {
          indices.set(index, imageCount);
          imageCount += 1;
        } else if (block.type === "imageRow") {
          indices.set(index, imageCount);
          imageCount += Math.min((block.images || []).length, 5);
        }
      });
    }
    return indices;
  }, [review, hasCustomContent]);
  const reviewVideoId = review?.videoID;
  const [remoteRatings, setRemoteRatings] = useState(null);
  const [videoOpen, setVideoOpen] = useState(false);
  const [videoDetails, setVideoDetails] = useState(null);
  const [expandedImageIndex, setExpandedImageIndex] = useState(null);
  const lightboxCloseRef = useRef(null);

  useEffect(() => {
    let active = true;
    setRemoteRatings(null);
    if (!review?.slug) return () => { active = false; };
    getPublicReviewRatings(review.slug).then((ratings) => { if (active && ratings) setRemoteRatings(ratings); });
    return () => { active = false; };
  }, [review?.slug]);

  useEffect(() => {
    let active = true;
    setVideoDetails(null);
    if (!reviewVideoId) return () => { active = false; };

    const updateDetails = () => getVideoDetailsByIds([reviewVideoId]).then((details) => {
      if (active) setVideoDetails(details[reviewVideoId] || null);
    });
    updateDetails();
    const timer = window.setInterval(updateDetails, 15 * 60 * 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [reviewVideoId]);

  useEffect(() => {
    if (expandedImageIndex === null) return undefined;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement;
    lightboxCloseRef.current?.focus();
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setExpandedImageIndex(null);
      } else if (event.key === "ArrowRight" && reviewImages.length > 1) {
        event.preventDefault();
        setExpandedImageIndex((index) => (index + 1) % reviewImages.length);
      } else if (event.key === "ArrowLeft" && reviewImages.length > 1) {
        event.preventDefault();
        setExpandedImageIndex((index) => (index - 1 + reviewImages.length) % reviewImages.length);
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.();
    };
  }, [expandedImageIndex, reviewImages]);

  if (!review) {
    if (!loaded) return <section className="review-page"><p>Loading review…</p></section>;
    return (
      <section className="review-page">
        <div className="review-page-header review-page-header--missing">
          <Link className="review-back-link" to="/reviews">← All reviews</Link>
          <h1 className="review-title page-title">damn this page doesn’t exist! (yet!)</h1>
          <p>That link doesn’t match a review yet.</p>
          <Link className="review-back-link" to="/">Back to home</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="review-page">
      <Link className="review-page-breadcrumb" to="/reviews">← All reviews</Link>
      <article className="review-article">
        <header className="review-page-header">
          <div className="review-header-video-share">
            {youtubeVideoId(review.videoID) && <div className="review-header-video"><iframe src={`https://www.youtube-nocookie.com/embed/${youtubeVideoId(review.videoID)}`} title={`${review.title} video`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" /></div>}
            <ShareButton title={review.title} text={`Flight review: ${review.title}${review.route ? ` · ${review.route}` : ""}`} url={`/review-pages/${review.slug}`} label={`Share ${review.title}`} iconOnly className="review-detail-share" />
          </div>
          {review.logo && (
            <img src={review.logo} alt="" className="airline-logo review-page-logo" />
          )}
          <div className="review-page-heading">
            <div className="review-page-kicker">{review.date}</div>
            <h1 className="review-title page-title">{review.title}</h1>
            <div className="review-route">{review.route}</div>
            <div className="review-rating" aria-label={`Rated ${review.rating} out of 5`}>
              {"⭐".repeat(review.rating)}{"☆".repeat(5 - review.rating)}
              <span className="rating-number">{review.rating}/5</span>
            </div>
          </div>
        </header>

        <div className="review-facts review-details" aria-label="Flight details">
          <div><strong>Aircraft:</strong> {review.aircraft}</div>
          <div><strong>Flight Time:</strong> {review.flightTime}</div>
          <div><strong>Seat:</strong> {review.seat}</div>
          <div><strong>Date:</strong> {review.date}</div>
        </div>

        <div className={`review-article-body${hasCustomContent ? " review-article-body--custom" : ""}`}>
          {hasCustomContent ? (
            <div className="review-custom-content">
              {review.content.map((block, index) => {
                if (block.type === "heading") {
                  return <h2 key={index}>{block.text}</h2>;
                }
                if (block.type === "paragraph") {
                  return <p className="review-content-paragraph" key={index}>{block.text}</p>;
                }
                if (block.type === "quote") {
                  return <blockquote key={index}>{block.text}</blockquote>;
                }
                if (block.type === "youtube") {
                  const videoId = youtubeVideoId(block.videoID || block.url);
                  if (!videoId) return null;
                  return <figure className={`review-content-video review-content-video--${block.layout || "wide"}`} style={block.width ? { "--review-content-video-width": cssDimension(block.width) } : undefined} key={index}><div className="review-youtube-frame"><iframe src={`https://www.youtube-nocookie.com/embed/${videoId}`} title={block.title || `${review.title} video`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen loading="lazy" /></div>{block.caption && <figcaption>{block.caption}</figcaption>}</figure>;
                }
                if (block.type === "image") {
                  return (
                    <figure
                      className={`review-content-image review-content-image--${block.layout || "wide"}`}
                      style={block.width ? { "--review-content-image-width": cssDimension(block.width) } : undefined}
                      key={index}
                    >
                      <button
                        type="button"
                        className="review-image-trigger"
                        onClick={() => setExpandedImageIndex(customImageIndices.get(index))}
                        aria-label={`Expand image${block.alt ? `: ${block.alt}` : ""}`}
                      >
                        <ImageWatermark className="watermarked-image--block"><img src={block.src} alt={block.alt || ""} style={exposureStyle(block.exposure)} loading="lazy" /></ImageWatermark>
                      </button>
                      {block.caption && <figcaption>{block.caption}</figcaption>}
                    </figure>
                  );
                }
                if (block.type === "imageRow") {
                  const images = (block.images || []).slice(0, 5);
                  const firstImageIndex = customImageIndices.get(index);
                  if (!images.length) return null;
                  return (
                    <div className="review-content-image-row" style={{ "--review-image-row-count": images.length }} key={index}>
                      {images.map((image, imageIndex) => (
                        <figure className="review-content-image" key={imageIndex}>
                          <button
                            type="button"
                            className="review-image-trigger"
                            onClick={() => setExpandedImageIndex(firstImageIndex + imageIndex)}
                            aria-label={`Expand image${image.alt ? `: ${image.alt}` : ""}`}
                          >
                            <ImageWatermark className="watermarked-image--block"><img src={image.src} alt={image.alt || ""} style={exposureStyle(image.exposure)} loading="lazy" /></ImageWatermark>
                          </button>
                          {image.caption && <figcaption>{image.caption}</figcaption>}
                        </figure>
                      ))}
                    </div>
                  );
                }
                if (block.type === "split") {
                  return (
                    <section
                      className={`review-content-split review-content-split--${block.imagePosition === "left" ? "left" : "right"}`}
                      style={block.imageWidth ? { "--review-split-image-width": cssDimension(block.imageWidth) } : undefined}
                      key={index}
                    >
                      <div className="review-content-split-copy">
                        {(block.paragraphs || []).map((paragraph, paragraphIndex) => (
                          <p key={paragraphIndex}>{paragraph}</p>
                        ))}
                      </div>
                      <figure className="review-content-image">
                        <button
                          type="button"
                          className="review-image-trigger"
                          onClick={() => setExpandedImageIndex(customImageIndices.get(index))}
                          aria-label={`Expand image${block.alt ? `: ${block.alt}` : ""}`}
                        >
                          <ImageWatermark className="watermarked-image--block"><img src={block.src} alt={block.alt || ""} style={exposureStyle(block.exposure)} loading="lazy" /></ImageWatermark>
                        </button>
                        {block.caption && <figcaption>{block.caption}</figcaption>}
                      </figure>
                    </section>
                  );
                }
                return null;
              })}
            </div>
          ) : (
            <>
              <div className="review-story">
                <p>{review.story}</p>
              </div>
              {review.images?.length > 0 && (
                <aside className="review-page-image-rail" aria-label="Flight photos">
                  {review.images.map((img, i) => (
                    <button
                      key={i}
                      type="button"
                      className="review-image-trigger"
                      onClick={() => setExpandedImageIndex(i)}
                      aria-label={`Expand ${review.title} flight photo ${i + 1}`}
                    >
                      <ImageWatermark className="watermarked-image--block"><img src={img} alt={`${review.title} flight ${i + 1}`} loading="lazy" /></ImageWatermark>
                    </button>
                  ))}
                </aside>
              )}
            </>
          )}
        </div>
        <ReviewRatings ratings={remoteRatings || review.categoryRatings || {}} />
      </article>
      <CommentsSection context={`review:${review.slug}`} title="Comments" />

      {(previousReview || nextReview) && <nav className="review-neighbor-grid" aria-label="Previous and next reviews">
        {[{ item: nextReview, label: "Next review", direction: "next" }, { item: previousReview, label: "Previous review", direction: "previous" }].filter(({ item }) => item).map(({ item, label, direction }) => (
          <Link className={`review-neighbor-card review-neighbor-card--${direction}`} to={`/review-pages/${item.slug}`} key={direction}>
            <div className="review-neighbor-image">
              {reviewCoverImage(item)
                ? <ImageWatermark className="watermarked-image--block"><img src={reviewCoverImage(item)} alt="" loading="lazy" /></ImageWatermark>
                : <span className="review-neighbor-image-fallback" aria-hidden="true">✈</span>}
            </div>
            <div className="review-neighbor-copy">
              <span className="review-neighbor-label">{label}</span>
              <h2>{item.title}</h2>
              <p>{item.route}</p>
            </div>
          </Link>
        ))}
      </nav>}

      <div className="review-page-footer">
        {review.videoID && (
          <div className="review-video-action">
            <button
              onClick={() => setVideoOpen(true)}
              className="btn review-video-btn"
              title="Watch video"
            >
              ▶ Watch Video
            </button>
            <small className="review-video-views">
              {Number.isFinite(videoDetails?.viewCount)
                ? `${new Intl.NumberFormat().format(videoDetails.viewCount)} views`
                : "Views unavailable"}
            </small>
          </div>
        )}
        <Link className="review-back-link" to="/reviews">
          ← All reviews
        </Link>
      </div>

      {expandedImageIndex !== null && reviewImages[expandedImageIndex] && (
        <div
          className="image-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={reviewImages[expandedImageIndex].alt || "Expanded review image"}
          onClick={(event) => {
            if (event.target === event.currentTarget) setExpandedImageIndex(null);
          }}
        >
          <button
            ref={lightboxCloseRef}
            type="button"
            className="lightbox-control image-lightbox-close"
            onClick={() => setExpandedImageIndex(null)}
            aria-label="Close expanded image"
          >
            ×
          </button>
          {reviewImages.length > 1 && (
            <>
              <button
                type="button"
                className="lightbox-control image-lightbox-nav image-lightbox-nav--previous"
                onClick={() => setExpandedImageIndex((expandedImageIndex - 1 + reviewImages.length) % reviewImages.length)}
                aria-label="Previous image"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m14.5 5-7 7 7 7" />
                </svg>
              </button>
              <button
                type="button"
                className="lightbox-control image-lightbox-nav image-lightbox-nav--next"
                onClick={() => setExpandedImageIndex((expandedImageIndex + 1) % reviewImages.length)}
                aria-label="Next image"
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m9.5 5 7 7-7 7" />
                </svg>
              </button>
            </>
          )}
          <ImageWatermark><img src={reviewImages[expandedImageIndex].src} alt={reviewImages[expandedImageIndex].alt} style={exposureStyle(reviewImages[expandedImageIndex].exposure)} decoding="async" fetchPriority="high" /></ImageWatermark>
        </div>
      )}

      {/* VIDEO MODAL */}
      {videoOpen && review.videoID && (
        <div className="featured-modal home-video-modal" onClick={() => setVideoOpen(false)}>
          <div className="featured-modal-content" onClick={(e) => e.stopPropagation()}>
            <iframe
              width="100%"
              height="500px"
              src={`https://www.youtube.com/embed/${review.videoID}`}
              title={videoDetails?.title || review.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      )}
    </section>
  );
}
