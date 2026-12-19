import { profile } from '../portfolio.js';
import Arrow from '../components/Arrow.jsx';

export default function Contact() {
    return (
        <section id="contact" className="section contact section-sage" aria-labelledby="contact-title" tabIndex="-1">
            <div className="wrap contact-layout">
                <div>
                    <h2 id="contact-title">Let’s connect.</h2>
                    <p>{profile.interests}</p>
                    <p>{profile.availability}.</p>
                </div>
                <div className="contact-links">
                    {profile.emails.map(email => (
                        <a key={email} className="email-link" href={`mailto:${email}`}>
                            <span>{email}</span>
                            <Arrow direction="diagonal" />
                        </a>
                    ))}
                    <a className="phone-link" href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
                    <ul className="social-links">
                        {profile.links.map(link => (
                            <li key={link.label}>
                                <a href={link.href} aria-label={link.label}>
                                    <span
                                        className="social-icon"
                                        aria-hidden="true"
                                        style={{ maskImage: `url(/icons/${link.icon}.svg)` }}
                                    />
                                    {!link.iconOnly && link.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
