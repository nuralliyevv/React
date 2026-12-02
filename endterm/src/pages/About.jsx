import { CalendarDays, Sun } from 'lucide-react';
import PageHead from '../components/PageHead.jsx';

function About() {
  return (
    <>
      <PageHead
        eyebrow="ABOUT THE PROJECT"
        title="A greener corner starts with an idea"
        note="Urban Garden helps turn even a small balcony into a place where something grows."
      />
      <div className="about-grid">
        <article className="about-card about-featured">
          <span className="big-emoji">🪴</span>
          <h2>
            Closer to the soil,
            <br />
            wherever you are.
          </h2>
          <p>
            We bring together an approachable plant catalog and simple tools for planning your own
            urban garden.
          </p>
        </article>
        <article className="about-card">
          <span className="feature-icon icon-sage">
            <Sun />
          </span>
          <h3>Plants for your conditions</h3>
          <p>Choose plants by sunlight, space, season, and care level.</p>
        </article>
        <article className="about-card">
          <span className="feature-icon icon-peach">
            <CalendarDays />
          </span>
          <h3>A harvest with a date</h3>
          <p>See an estimated harvest date and progress for every planting.</p>
        </article>
      </div>
    </>
  );
}

export default About;
