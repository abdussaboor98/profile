import { education } from '../portfolio.js';

export default function Education() {
    return (
        <section id="education" className="section" aria-labelledby="education-title" tabIndex="-1">
            <div className="wrap">
                <h2 className="section-heading" id="education-title">Education</h2>
                <div className="education-grid">
                    {education.map(item => (
                        <article className="education-entry" key={item.degree}>
                            <h3>{item.degree}</h3>
                            <p className="institution">{item.institution}</p>
                            <p className="education-dates">{item.dates}</p>
                            {item.note && <p className="graduation">{item.note}</p>}
                            {item.description && <p>{item.description}</p>}
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
