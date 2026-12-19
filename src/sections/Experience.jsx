import { experience } from '../portfolio.js';
import Tags from '../components/Tags.jsx';

function CareerProgression({ roles }) {
    return (
        <details className="progression">
            <summary>
                Career progression
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                </svg>
            </summary>
            <ol>
                {roles.map(({ role, dates }) => (
                    <li key={role}>
                        <strong>{role}</strong>
                        <span>{dates}</span>
                    </li>
                ))}
            </ol>
        </details>
    );
}

function ExperienceEntry({ job }) {
    return (
        <article className="experience-entry">
            <p className="experience-dates">{job.dates}</p>
            <div className="experience-body">
                <h3>{job.organization}</h3>
                <p className="job-role">{job.role}</p>
                <p className="job-context">{job.context}</p>
                {job.summary && <p>{job.summary}</p>}
                {job.details && (
                    <ul className="job-details">
                        {job.details.map(detail => <li key={detail}>{detail}</li>)}
                    </ul>
                )}
                {job.tags && <Tags items={job.tags} />}
                {job.progression && <CareerProgression roles={job.progression} />}
            </div>
        </article>
    );
}

export default function Experience() {
    return (
        <section id="experience" className="section section-sage" aria-labelledby="experience-title" tabIndex="-1">
            <div className="wrap">
                <h2 className="section-heading" id="experience-title">Experience</h2>
                <div className="timeline">
                    {experience.map(job => <ExperienceEntry key={job.organization} job={job} />)}
                </div>
            </div>
        </section>
    );
}
