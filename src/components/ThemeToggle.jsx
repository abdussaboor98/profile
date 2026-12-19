import { useEffect, useLayoutEffect, useState } from 'react';

const storageKey = 'portfolio-theme';
const darkScheme = window.matchMedia?.('(prefers-color-scheme: dark)');

function savedTheme() {
    try {
        const theme = localStorage.getItem(storageKey);
        return theme === 'light' || theme === 'dark' ? theme : null;
    } catch {
        return null;
    }
}

export default function ThemeToggle() {
    const [preference, setPreference] = useState(savedTheme);
    const [systemDark, setSystemDark] = useState(() => darkScheme?.matches);
    const theme = preference ?? (systemDark ? 'dark' : 'light');
    const dark = theme === 'dark';

    useEffect(() => {
        function syncSystem() {
            setSystemDark(darkScheme.matches);
        }

        function syncTabs(event) {
            // Clearing all site storage also clears the override.
            if (event.key === storageKey || event.key === null) setPreference(savedTheme());
        }

        darkScheme?.addEventListener('change', syncSystem);
        window.addEventListener('storage', syncTabs);
        return () => {
            darkScheme?.removeEventListener('change', syncSystem);
            window.removeEventListener('storage', syncTabs);
        };
    }, []);

    useLayoutEffect(() => {
        const root = document.documentElement;
        root.dataset.theme = theme;
        document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--paper').trim();
    }, [theme]);

    function toggle() {
        const next = dark ? 'light' : 'dark';
        setPreference(next);
        try {
            localStorage.setItem(storageKey, next);
        } catch {
            // Keep the choice for this page even if it cannot be saved.
        }
    }

    return (
        <button
            type="button"
            className="theme-toggle"
            aria-label="Dark mode"
            aria-pressed={dark}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggle}
        >
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {dark ? (
                    <>
                        <circle cx="12" cy="12" r="4.5" />
                        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
                    </>
                ) : (
                    <path d="M20.7 14.2A9 9 0 0 1 9.8 3.3a9 9 0 1 0 10.9 10.9Z" />
                )}
            </svg>
        </button>
    );
}
