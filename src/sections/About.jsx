import { profile } from '../portfolio.js';
import Arrow from '../components/Arrow.jsx';
import Portrait from '../components/Portrait.jsx';

export default function About() {
    return (
        <section
            id="about"
            className={profile.portrait ? 'hero wrap with-portrait' : 'hero wrap'}
            aria-labelledby="intro-title"
            tabIndex="-1"
        >
            <div className="hero-copy">
                <h1 id="intro-title">
                    <span>Hi, I’m</span> {profile.name}<span className="name-dot" aria-hidden="true">.</span>
                </h1>
                <p className="hero-role">
                    I’m a <strong>software engineer</strong> completing a master’s in <strong>machine learning.</strong>
                </p>
                <div className="hero-actions">
                    <a className="button button-primary" href="#contact">Get in touch<Arrow /></a>
                    <a className="button button-secondary" href="#experience">View experience</a>
                </div>
                <p className="availability">
                    <span className="location-label">
                        <span className="location-dot" aria-hidden="true" />
                        {profile.location}
                    </span>
                    <span>{profile.availability}</span>
                </p>
            </div>
            {profile.portrait && <Portrait src={profile.portrait} name={profile.name} />}
            <div className="hero-overview">
                <div>
                    <h2>Software engineering</h2>
                    <p>{profile.industry}</p>
                </div>
                <div>
                    <h2>Applied research</h2>
                    <p>{profile.research}</p>
                </div>
            </div>
        </section>
    );
}
