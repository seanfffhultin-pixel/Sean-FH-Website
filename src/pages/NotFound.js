import React from "react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="not-found-page">
      <section className="not-found-content">
        <p className="not-found-code">404</p>
        <span className="not-found-plane" aria-hidden="true">✈</span>
        <h1>damn this page doesn’t exist! <span>(yet!)</span></h1>
        <p></p>
        <Link className="btn not-found-home" to="/">Back to home</Link>
      </section>
    </main>
  );
}
