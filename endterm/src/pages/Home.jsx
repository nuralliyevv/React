import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, Leaf, Shovel, Sun } from 'lucide-react';

function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" /> GROW SOMETHING GOOD
          </div>
          <h1>
            Your little
            <br />
            <em>garden of big</em> plans.
          </h1>
          <p>
            Find plants for your space, plan your beds, and keep an eye on your harvest—all in one
            place.
          </p>
          <div className="hero-actions">
            <Link to="/plants" className="button">
              Explore plants <ArrowRight size={17} />
            </Link>
            <Link to="/signup" className="text-link">
              Start your garden <ArrowRight size={15} />
            </Link>
          </div>
          <div className="hero-proof">
            <div className="proof-avatars">
              <span>🌱</span>
              <span>🍅</span>
              <span>🌼</span>
            </div>
            <span>120 plants to explore</span>
          </div>
        </div>
        <div className="hero-art">
          <div className="sun-disc" />
          <div className="hero-label label-top">
            <Sun size={15} /> 6 hours of sun
          </div>
          <div className="plant-illustration">
            <div className="leaf-shape leaf-a" />
            <div className="leaf-shape leaf-b" />
            <div className="leaf-shape leaf-c" />
            <div className="stem" />
            <div className="pot">
              <span>🌿</span>
            </div>
          </div>
          <div className="hero-label label-bottom">
            <span className="mini-check">
              <Check size={13} />
            </span>{' '}
            First leaves in 8 days
          </div>
          <span className="art-caption">BASIL · BALCONY NO. 1</span>
        </div>
      </section>
      <section className="feature-row">
        <div className="feature">
          <span className="feature-icon icon-sage">
            <Leaf />
          </span>
          <div>
            <b>A garden that fits your space</b>
            <p>Find plants that thrive in your growing conditions.</p>
          </div>
        </div>
        <div className="feature">
          <span className="feature-icon icon-peach">
            <CalendarDays />
          </span>
          <div>
            <b>Harvest planning</b>
            <p>Know when to water and when to expect your first harvest.</p>
          </div>
        </div>
        <div className="feature">
          <span className="feature-icon icon-yellow">
            <Shovel />
          </span>
          <div>
            <b>Your whole garden, in one place</b>
            <p>Keep beds, plantings, and notes close at hand.</p>
          </div>
        </div>
      </section>
      <section className="home-bottom">
        <div>
          <div className="eyebrow">GETTING STARTED</div>
          <h2>
            Even if this is
            <br />
            your very first seed.
          </h2>
        </div>
        <div className="step-list">
          <div>
            <span>01</span>
            <p>
              <b>Tell us about your space.</b> Balcony, windowsill, or backyard—set up a bed.
            </p>
          </div>
          <div>
            <span>02</span>
            <p>
              <b>Choose your plants.</b> Match plants to your sunlight, season, and experience.
            </p>
          </div>
          <div>
            <span>03</span>
            <p>
              <b>Grow together.</b> Track your plantings and catch your harvest at the right time.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;
