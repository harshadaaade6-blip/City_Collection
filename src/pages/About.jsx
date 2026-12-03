import React from "react";
import "./About.css";
const About = () => {
  return (
    <div className="about-page">
      {/* ABOUT HERO */}
      <section className="about-hero">
        <div className="about-hero-content">
          <p>MORE THAN JUST FASHION</p>
          <h1>Our Story</h1>
          <p>Style is a way to express who you are without saying a word.</p>
        </div>
      </section>

      {/* BRAND STORY */}
      <section className="about-story container">
        <div className="about-story-image">
          <img
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=80"
            alt="Fashion clothing collection"
          />
        </div>

        <div className="about-story-content">
          <p className="about-label">WELCOME TO CITY COLLECTION</p>

          <h2>Fashion for every generation.</h2>

          <p>
            City Collection is built around the idea that fashion should be
            simple, comfortable, and expressive. We believe everyone deserves to
            feel confident in what they wear.
          </p>

          <p>
            From everyday essentials to statement pieces, our collections bring
            together modern trends and timeless styles for every occasion.
          </p>

          <p>
            We are here to make finding your style easier, more enjoyable, and
            more personal.
          </p>
        </div>
      </section>

      {/* OUR MISSION */}
      <section className="mission-section">
        <div className="mission-content">
          <p className="about-label">WHAT WE BELIEVE</p>

          <h2>Our Mission</h2>

          <p>
            To bring fashionable, versatile and accessible clothing to everyone
            while encouraging individuality, confidence and creativity through
            personal style.
          </p>
        </div>
      </section>

      {/* WHY US */}
      <section className="why-section container">
        <div className="section-heading">
          <p className="about-label">THE CITY COLLECTION DIFFERENCE</p>
          <h2>Why Choose Us?</h2>
        </div>

        <div className="why-grid">
          <div className="why-card">
            <div className="why-icon">✦</div>
            <h3>Modern Styles</h3>
            <p>
              Discover styles inspired by the latest trends and timeless
              fashion.
            </p>
          </div>

          <div className="why-card">
            <div className="why-icon">♡</div>
            <h3>Comfort First</h3>
            <p>
              Clothing that fits naturally into your everyday life and keeps you
              comfortable.
            </p>
          </div>

          <div className="why-card">
            <div className="why-icon">✧</div>
            <h3>For Everyone</h3>
            <p>
              Fashion collections for men, women and kids, bringing styles for
              every generation.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL BANNER */}
      <section className="about-bottom">
        <h2>Wear your confidence.</h2>
        <p>Discover your style with City Collection.</p>

        <a href="/" className="about-button">
          EXPLORE COLLECTION
        </a>
      </section>
    </div>
  );
};

export default About;
