import { useEffect, useRef, useState } from 'react';
import { education, experience, navigation, profile, projects } from './portfolio.js';

function Arrow({ diagonal = false }) {
    return <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
        {diagonal ? <path d="M6 18 18 6M6 6h12v12" /> : <path d="M4 12h15m-6-6 6 6-6 6" />}
    </svg>;
}

function Tags({ items }) {
    return <ul className="tags" aria-label="Technologies and skills">{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function Header() {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState('about');
    const button = useRef(null);
    const header = useRef(null);

    useEffect(() => {
        let frame;
        const compact = window.matchMedia('(max-width: 56.25em)');
        const update = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                let current = 'about';
                const headerBottom = header.current.getBoundingClientRect().bottom;
                const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
                if (atEnd) current = 'contact';
                for (const [id] of navigation) {
                    const top = document.getElementById(id).getBoundingClientRect().top;
                    // On tall screens the last two anchors can share the same scroll position.
                    if (atEnd && window.location.hash === `#${id}` && top >= headerBottom) current = id;
                    if (!atEnd && top <= headerBottom + 100) current = id;
                }
                setActive(current);
            });
        };
        const resize = () => { if (!compact.matches) setOpen(false); update(); };
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('hashchange', update);
        window.addEventListener('resize', resize);
        update();
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', update);
            window.removeEventListener('hashchange', update);
            window.removeEventListener('resize', resize);
        };
    }, []);

    useEffect(() => {
        if (!open) return;
        const escape = event => {
            if (event.key === 'Escape') { setOpen(false); button.current?.focus(); }
        };
        const outside = event => { if (!header.current?.contains(event.target)) setOpen(false); };
        document.addEventListener('keydown', escape);
        document.addEventListener('pointerdown', outside);
        document.addEventListener('focusin', outside);
        return () => {
            document.removeEventListener('keydown', escape);
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('focusin', outside);
        };
    }, [open]);

    return <header className="site-header" ref={header}>
        <div className="wrap header-inner">
            <a className="site-logo" href="#about" aria-label={`${profile.name} — Back to top`} onClick={() => setOpen(false)} />
            <button className="menu-toggle" ref={button} aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(!open)}>
                {open ? 'Close' : 'Menu'}
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d={open ? 'm6 6 12 12M6 18 18 6' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
            </button>
            <nav id="navigation" className={open ? 'navigation is-open' : 'navigation'} aria-label="Main navigation">
                {navigation.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => {
                    setOpen(false);
                    document.getElementById(id)?.focus({ preventScroll: true });
                }}>{label}</a>)}
            </nav>
        </div>
    </header>;
}

function Portrait() {
    const portrait = useRef(null);
    const reset = () => {
        portrait.current?.style.setProperty('--offset-x', '0px');
        portrait.current?.style.setProperty('--offset-y', '0px');
    };
    useEffect(() => {
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        preference.addEventListener('change', reset);
        return () => preference.removeEventListener('change', reset);
    }, []);
    const move = event => {
        if (event.pointerType === 'touch' || !window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        portrait.current.style.setProperty('--offset-x', `${((event.clientX - bounds.left) / bounds.width - 0.5) * 10}px`);
        portrait.current.style.setProperty('--offset-y', `${((event.clientY - bounds.top) / bounds.height - 0.5) * 10}px`);
    };
    return <div className="portrait-block">
        <div className="portrait-frame" ref={portrait} onPointerMove={move} onPointerLeave={reset}>
            <img src={profile.portrait} alt={profile.name} width="320" height="377" fetchPriority="high" />
        </div>
    </div>;
}

function ScreenshotGallery({ screens }) {
    const dialog = useRef(null);
    const trigger = useRef(null);
    const [index, setIndex] = useState(null);
    const [zoomed, setZoomed] = useState(false);
    const screen = screens[index];

    const move = step => {
        setIndex(current => (current + step + screens.length) % screens.length);
        setZoomed(false);
    };
    const navigate = event => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (zoomed && event.target.classList.contains('gallery-stage')) return;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            move(event.key === 'ArrowLeft' ? -1 : 1);
        }
    };

    return <>
        <button type="button" className="text-link gallery-trigger" ref={trigger} aria-haspopup="dialog"
            onClick={() => {
                setIndex(0);
                dialog.current.showModal();
            }}>
            <img src={screens[0].src} alt="" width="1500" height="847" loading="lazy" />
            <span>View {screens.length} screenshots</span>
        </button>
        <dialog className="screenshot-gallery" ref={dialog} aria-label="Jisr app screenshots"
            onKeyDown={navigate}
            onClick={event => { if (event.target === event.currentTarget) dialog.current.close(); }}
            onClose={() => {
                setIndex(null);
                setZoomed(false);
                trigger.current.focus({ preventScroll: true });
            }}>
            <div className="gallery-toolbar">
                <strong>Jisr app</strong>
                <div className="gallery-controls">
                    <button type="button" aria-label="Previous screenshot" onClick={() => move(-1)}><Arrow /></button>
                    <span>{index + 1} / {screens.length}</span>
                    <button type="button" aria-label="Next screenshot" onClick={() => move(1)}><Arrow /></button>
                </div>
                <div className="gallery-tools">
                    <button type="button" aria-label={zoomed ? 'Zoom out' : 'Zoom in'} onClick={() => setZoomed(!zoomed)}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="10" cy="10" r="7" /><path d="m15 15 6 6M7 10h6" />
                            {!zoomed && <path d="M10 7v6" />}
                        </svg>
                    </button>
                    <button type="button" aria-label="Close gallery" onClick={() => dialog.current.close()}>
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5" /></svg>
                    </button>
                </div>
            </div>
            {screen && <figure>
                <div key={screen.src} className={zoomed ? 'gallery-stage zoomed' : 'gallery-stage'} tabIndex={zoomed ? 0 : undefined}>
                    <img src={screen.src} alt={screen.alt} />
                </div>
                <figcaption aria-live="polite" aria-atomic="true">
                    <strong>{screen.title}</strong>
                    <p>{screen.caption}</p>
                </figcaption>
            </figure>}
        </dialog>
    </>;
}

function ProjectCard({ project }) {
    const featured = project.id === 'tacit';
    const status = <p className="project-status">
        {project.status} {project.contribution && <span>{project.contribution}</span>}
    </p>;

    return <article className={featured ? 'project-panel featured' : 'project-panel'}
        id={`project-${project.id}`} tabIndex="-1" aria-labelledby={`title-${project.id}`}>
        <div>
            <h3 id={`title-${project.id}`}>{project.title}</h3>
            {featured && status}
            <p className="project-summary">{project.summary}</p>
        </div>
        <div className="project-footer">
            <Tags items={project.tags} />
            <div className="project-meta">
                {!featured && status}
                {(project.screenshots || project.links) && <div className="project-actions">
                    {project.screenshots && <ScreenshotGallery screens={project.screenshots} />}
                    {project.links?.map(link => <a className="text-link" href={link.href} key={link.href}
                        aria-describedby={`title-${project.id}`}>{link.label}<Arrow diagonal /></a>)}
                </div>}
            </div>
        </div>
    </article>;
}

function ProjectSection({ group, title, shaded = false }) {
    return <section id={group} className={`section ${shaded ? 'section-sage' : ''}`} aria-labelledby={`${group}-title`} tabIndex="-1">
        <div className="wrap">
            <h2 className="section-heading" id={`${group}-title`}>{title}</h2>
            <div className="project-grid">{projects.filter(project => project.group === group).map(project => <ProjectCard key={project.id} project={project} />)}</div>
        </div>
    </section>;
}

export default function App() {
    useEffect(() => {
        const id = window.location.hash.slice(1);
        if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
    }, []);

    return <>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        <main id="main" tabIndex="-1">
            <section id="about" className={profile.portrait ? 'hero wrap with-portrait' : 'hero wrap'} aria-labelledby="intro-title" tabIndex="-1">
                <div className="hero-copy">
                    <h1 id="intro-title"><span>Hi, I’m</span> {profile.name}<span className="name-dot" aria-hidden="true">.</span></h1>
                    <p className="hero-role">I’m a <strong>software engineer</strong> completing a master’s in <strong>machine learning.</strong></p>
                    <div className="hero-actions">
                        <a className="button button-primary" href="#contact">Get in touch<Arrow /></a>
                        <a className="button button-secondary" href="#experience">View experience</a>
                    </div>
                    <p className="availability">
                        <span className="location-label"><span className="location-dot" aria-hidden="true" />{profile.location}</span>
                        <span>{profile.availability}</span>
                    </p>
                </div>
                {profile.portrait && <Portrait />}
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
            <section id="experience" className="section section-sage" aria-labelledby="experience-title" tabIndex="-1">
                <div className="wrap">
                    <h2 className="section-heading" id="experience-title">Experience</h2>
                    <div className="timeline">{experience.map(job => <article className="experience-entry" key={job.organization}>
                        <p className="experience-dates">{job.dates}</p>
                        <div className="experience-body"><h3>{job.organization}</h3><p className="job-role">{job.role}</p><p className="job-context">{job.context}</p>
                            {job.summary && <p>{job.summary}</p>}
                            {job.details && <ul className="job-details">{job.details.map(detail => <li key={detail}>{detail}</li>)}</ul>}
                            {job.tags && <Tags items={job.tags} />}
                            {job.progression && <div className="progression"><h4>Career progression</h4><ol>{job.progression.map(([role, dates]) => <li key={role}><strong>{role}</strong><span>{dates}</span></li>)}</ol></div>}
                        </div>
                    </article>)}</div>
                </div>
            </section>
            <ProjectSection group="research" title="Research projects" />
            <ProjectSection group="software" title="Software projects" shaded />
            <section id="education" className="section" aria-labelledby="education-title" tabIndex="-1">
                <div className="wrap">
                    <h2 className="section-heading" id="education-title">Education</h2>
                    <div className="education-grid">{education.map(item => <article className="education-entry" key={item.degree}><h3>{item.degree}</h3><p className="institution">{item.institution}</p><p className="education-dates">{item.dates}</p>{item.note && <p className="graduation">{item.note}</p>}{item.description && <p>{item.description}</p>}</article>)}</div>
                </div>
            </section>
            <section id="contact" className="section contact section-sage" aria-labelledby="contact-title" tabIndex="-1">
                <div className="wrap contact-layout">
                    <div>
                        <h2 id="contact-title">Let’s connect.</h2>
                        <p>{profile.interests}</p>
                        <p>{profile.availability}.</p>
                    </div>
                    <div className="contact-links">
                        {profile.emails.map(email => <a key={email} className="email-link" href={`mailto:${email}`}>
                            <span>{email}</span><Arrow diagonal />
                        </a>)}
                        <a className="phone-link" href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
                        <ul className="social-links">{profile.links.map(link => <li key={link.label}>
                            <a href={link.href} aria-label={link.label}>
                                <span className="social-icon" aria-hidden="true" style={{ maskImage: `url(/icons/${link.icon}.svg)` }} />
                                {link.label !== 'X' && link.label}
                            </a>
                        </li>)}</ul>
                    </div>
                </div>
            </section>
        </main>
        <footer className="site-footer wrap"><span>Abdus Saboor</span><p>Software engineering & applied ML</p><a href="#about">Back to top<svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M12 20V4m-6 6 6-6 6 6" /></svg></a></footer>
    </>;
}
