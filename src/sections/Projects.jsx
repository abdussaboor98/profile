import { projects } from '../portfolio.js';
import Arrow from '../components/Arrow.jsx';
import Tags from '../components/Tags.jsx';
import ScreenshotGallery from '../components/ScreenshotGallery.jsx';

function ProjectCard({ project }) {
    const titleId = `title-${project.id}`;
    const hasGallery = Boolean(project.screenshots?.length);
    const hasActions = hasGallery || Boolean(project.links?.length);
    const status = (
        <p className="project-status">
            {project.status} {project.contribution && <span>{project.contribution}</span>}
        </p>
    );

    return (
        <article
            className={project.featured ? 'project-panel featured' : 'project-panel'}
            id={`project-${project.id}`}
            tabIndex="-1"
            aria-labelledby={titleId}
        >
            <div>
                <h3 id={titleId}>{project.title}</h3>
                {project.featured && status}
                <p className="project-summary">{project.summary}</p>
            </div>
            <div className="project-footer">
                <Tags items={project.tags} />
                <div className="project-meta">
                    {!project.featured && status}
                    {hasActions && (
                        <div className="project-actions">
                            {hasGallery && (
                                <ScreenshotGallery
                                    title={project.galleryTitle ?? project.title}
                                    screens={project.screenshots}
                                />
                            )}
                            {project.links?.map(link => (
                                <a className="text-link" key={link.href} href={link.href} aria-describedby={titleId}>
                                    {link.label}<Arrow direction="diagonal" />
                                </a>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
}

export default function Projects({ group, title, shaded = false }) {
    const entries = projects.filter(project => project.group === group);
    const titleId = `${group}-title`;

    return (
        <section
            id={group}
            className={shaded ? 'section section-sage' : 'section'}
            aria-labelledby={titleId}
            tabIndex="-1"
        >
            <div className="wrap">
                <h2 className="section-heading" id={titleId}>{title}</h2>
                <div className="project-grid">
                    {entries.map(project => <ProjectCard key={project.id} project={project} />)}
                </div>
            </div>
        </section>
    );
}
