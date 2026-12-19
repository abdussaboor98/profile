import { useRef, useState } from 'react';
import Arrow from './Arrow.jsx';

export default function ScreenshotGallery({ title, screens }) {
    const dialog = useRef(null);
    const trigger = useRef(null);
    const [index, setIndex] = useState(null);
    const [zoomed, setZoomed] = useState(false);
    const screen = index === null ? null : screens[index];

    function openGallery() {
        setIndex(0);
        dialog.current.showModal();
    }

    function resetGallery() {
        setIndex(null);
        setZoomed(false);
        trigger.current.focus({ preventScroll: true });
    }

    function move(step) {
        setIndex(current => (current + step + screens.length) % screens.length);
        setZoomed(false);
    }

    function navigate(event) {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        // Let arrow keys pan the image when the zoomed stage has focus.
        if (zoomed && event.target.classList.contains('gallery-stage')) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

        event.preventDefault();
        move(event.key === 'ArrowLeft' ? -1 : 1);
    }

    return (
        <>
            <button
                type="button"
                className="text-link gallery-trigger"
                ref={trigger}
                aria-haspopup="dialog"
                onClick={openGallery}
            >
                <img src={screens[0].src} alt="" width="1500" height="847" loading="lazy" />
                <span>View {screens.length} screenshots</span>
            </button>
            <dialog
                className="screenshot-gallery"
                ref={dialog}
                aria-label={`${title} screenshots`}
                onKeyDown={navigate}
                onClick={event => {
                    if (event.target === event.currentTarget) dialog.current.close();
                }}
                onClose={resetGallery}
            >
                <div className="gallery-toolbar">
                    <strong>{title}</strong>
                    <div className="gallery-controls">
                        <button type="button" aria-label="Previous screenshot" onClick={() => move(-1)}>
                            <Arrow />
                        </button>
                        {screen && <span>{index + 1} / {screens.length}</span>}
                        <button type="button" aria-label="Next screenshot" onClick={() => move(1)}>
                            <Arrow />
                        </button>
                    </div>
                    <div className="gallery-tools">
                        <button
                            type="button"
                            aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
                            onClick={() => setZoomed(!zoomed)}
                        >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="10" cy="10" r="7" />
                                <path d="m15 15 6 6M7 10h6" />
                                {!zoomed && <path d="M10 7v6" />}
                            </svg>
                        </button>
                        <button type="button" aria-label="Close gallery" onClick={() => dialog.current.close()}>
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="m5 5 14 14M5 19 19 5" />
                            </svg>
                        </button>
                    </div>
                </div>
                {screen && (
                    <figure>
                        <div
                            key={screen.src}
                            className={zoomed ? 'gallery-stage zoomed' : 'gallery-stage'}
                            tabIndex={zoomed ? 0 : undefined}
                        >
                            <img src={screen.src} alt={screen.alt} />
                        </div>
                        <figcaption aria-live="polite" aria-atomic="true">
                            <strong>{screen.title}</strong>
                            <p>{screen.caption}</p>
                        </figcaption>
                    </figure>
                )}
            </dialog>
        </>
    );
}
