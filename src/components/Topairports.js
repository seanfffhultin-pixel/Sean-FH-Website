import React, { useState, useEffect, useMemo, useRef } from "react";
import ImageWatermark from "./ImageWatermark";


export default function TopAirports() {

  const airports = useMemo(() => [
    { name: "1. Changi Airport, Singapore (SIN)", img: "/assets/IMG_6805.jpeg" },
    { name: "2. Suvarnabhumi Airport, Bangkok (BKK)", img: "/assets/IMG_3429.jpeg" },
    { name: "3. Zayed Airport, Abu Dhabi (AUH)", img: "/assets/IMG_4612.jpeg" },
    { name: "4. Chek Lap Kok Airport, Hong Kong (HKG)", img: "/assets/IMG_4613.jpeg" },
    { name: "5. Hamad Airport, Doha (DOH)", img: "/assets/IMG_7123.jpeg" },
  ], []);

  const [current, setCurrent] = useState(0);
  const isAnimating = useRef(false);

  /* Preload neighbours */

  useEffect(() => {
    const next = (current + 1) % airports.length;
    const prev = (current - 1 + airports.length) % airports.length;

    [airports[next], airports[prev]].forEach(item => {
      const img = new Image();
      img.src = item.img;
    });

  }, [current, airports]);

  /* Controlled slide change */

  const changeSlide = (direction) => {

    if (isAnimating.current) return;

    isAnimating.current = true;

    setCurrent(prev => {
      if (direction === "next") {
        return (prev + 1) % airports.length;
      } else {
        return prev === 0 ? airports.length - 1 : prev - 1;
      }
    });

    // Unlock after animation completes
    setTimeout(() => {
      isAnimating.current = false;
    }, 450); // match your fade animation timing
  };

  return (
    <section className="carousel-section" id="top-airports-section">

      <h3 className="carousel-heading">
        Top 5 Airports
      </h3>

      <div className="carousel-container">

        <div className="carousel-image-frame">
          <ImageWatermark className="watermarked-image--tile"><img
            key={current}
            src={airports[current].img}
            alt={airports[current].name}
            className="carousel-img fade"
            draggable={false}
          /></ImageWatermark>
        </div>

        <p className="carousel-title">
          {airports[current].name}
        </p>

        <button
          className="carousel-btn carousel-btn-left"
          onClick={() => changeSlide("prev")}
        >
          ‹
        </button>

        <button
          className="carousel-btn carousel-btn-right"
          onClick={() => changeSlide("next")}
        >
          ›
        </button>

      </div>

    </section>
  );
}
