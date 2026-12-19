import { useEffect, useLayoutEffect, useRef, useState } from 'react';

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

// Let the native button handle short presses. A completed or interrupted
// hold must consume the click the browser can send on release.
function useThemePress(dark, toggle, compare) {
    const press = useRef(null);
    const skipClick = useRef(false);

    function start(source) {
        if (press.current) return;
        skipClick.current = false;
        const timer = setTimeout(() => {
            skipClick.current = true;
            if (dark) compare();
        }, 1000);
        press.current = { source, timer };
    }

    function finish(source) {
        if (press.current?.source !== source) return;
        clearTimeout(press.current.timer);
        press.current = null;
    }

    function cancel() {
        if (!press.current) return;
        skipClick.current = true;
        finish(press.current.source);
    }

    useEffect(() => {
        window.addEventListener('blur', cancel);
        return () => {
            window.removeEventListener('blur', cancel);
            cancel();
        };
    }, [dark]);

    return {
        onPointerDown(event) {
            if (event.isPrimary && event.button === 0) start(event.pointerId);
        },
        onPointerMove(event) {
            // Touch input can retain pointer capture outside the button.
            if (press.current?.source !== event.pointerId) return;
            const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect();
            const { clientX: x, clientY: y } = event;
            if (x < left || x > right || y < top || y > bottom) cancel();
        },
        onPointerLeave(event) {
            if (press.current?.source === event.pointerId) cancel();
        },
        onPointerCancel: cancel,
        onPointerUp: event => finish(event.pointerId),
        onContextMenu(event) {
            if (press.current) event.preventDefault();
        },
        onKeyDown(event) {
            if (event.key === ' ' && !event.repeat) start('Space');
            if (event.key === 'Enter') skipClick.current = false;
            if (event.key === 'Escape') cancel();
        },
        onKeyUp(event) {
            if (event.key === ' ') finish('Space');
        },
        onBlur: cancel,
        onClick() {
            if (!skipClick.current) toggle();
            skipClick.current = false;
        },
    };
}

export default function ThemeToggle() {
    const [preference, setPreference] = useState(savedTheme);
    const [systemDark, setSystemDark] = useState(() => darkScheme?.matches);
    const [green, setGreen] = useState(false);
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
        if (dark && green) root.dataset.palette = 'green';
        else delete root.dataset.palette;
        if (!dark) setGreen(false);

        const paper = getComputedStyle(root).getPropertyValue('--paper').trim();
        document.querySelector('meta[name="theme-color"]').content = paper;
    }, [theme, green]);

    function toggle() {
        const next = dark ? 'light' : 'dark';
        setPreference(next);
        try {
            localStorage.setItem(storageKey, next);
        } catch {
            // Keep the choice for this page even if it cannot be saved.
        }
    }

    const press = useThemePress(dark, toggle, () => setGreen(current => !current));

    return (
        <button
            type="button"
            className="theme-toggle"
            aria-label="Dark mode"
            aria-pressed={dark}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            {...press}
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
