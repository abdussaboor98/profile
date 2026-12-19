import { useEffect, useRef, useState } from 'react';
import { navigation, profile } from '../portfolio.js';
import ThemeToggle from './ThemeToggle.jsx';

function activeSection(headerBottom) {
    const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
    if (atBottom) {
        // Education and Contact can share the last scroll position on tall screens.
        const id = window.location.hash.slice(1);
        const link = navigation.find(item => item.id === id);
        if (link && document.getElementById(id).getBoundingClientRect().top >= headerBottom) return id;
        return 'contact';
    }

    let current = 'about';
    for (const { id } of navigation) {
        const section = document.getElementById(id);
        if (section.getBoundingClientRect().top <= headerBottom + 100) current = id;
    }
    return current;
}

export default function Header() {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState('about');
    const button = useRef(null);
    const header = useRef(null);

    useEffect(() => {
        const compact = window.matchMedia?.('(max-width: 56.25em)');
        let frame;

        function update() {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                setActive(activeSection(header.current.getBoundingClientRect().bottom));
            });
        }

        function resize() {
            if (!compact?.matches) setOpen(false);
            update();
        }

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

        function closeOnEscape(event) {
            if (event.key !== 'Escape') return;
            setOpen(false);
            button.current.focus();
        }

        function closeOutside(event) {
            if (!header.current.contains(event.target)) setOpen(false);
        }

        document.addEventListener('keydown', closeOnEscape);
        document.addEventListener('pointerdown', closeOutside);
        document.addEventListener('focusin', closeOutside);

        return () => {
            document.removeEventListener('keydown', closeOnEscape);
            document.removeEventListener('pointerdown', closeOutside);
            document.removeEventListener('focusin', closeOutside);
        };
    }, [open]);

    function selectSection(id) {
        setOpen(false);
        document.getElementById(id).focus({ preventScroll: true });
    }

    const links = (
        <nav id="navigation" className={open ? 'navigation is-open' : 'navigation'} aria-label="Main navigation">
            {navigation.map(({ id, label }) => (
                <a
                    key={id}
                    href={`#${id}`}
                    aria-current={active === id ? 'location' : undefined}
                    onClick={() => selectSection(id)}
                >
                    {label}
                </a>
            ))}
        </nav>
    );

    return (
        <header className="site-header" ref={header}>
            <div className="wrap header-inner">
                <a
                    className="site-logo"
                    href="#about"
                    aria-label={`${profile.name} — Back to top`}
                    onClick={() => setOpen(false)}
                />
                {/* Keep Tab order aligned with the desktop row and the expanded mobile menu. */}
                {!open && links}
                <ThemeToggle />
                <button
                    type="button"
                    className="menu-toggle"
                    ref={button}
                    aria-expanded={open}
                    aria-controls="navigation"
                    onClick={() => setOpen(!open)}
                >
                    {open ? 'Close' : 'Menu'}
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                        <path d={open ? 'm6 6 12 12M6 18 18 6' : 'M4 7h16M4 12h16M4 17h16'} />
                    </svg>
                </button>
                {open && links}
            </div>
        </header>
    );
}
