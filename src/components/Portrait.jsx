import { useEffect, useRef } from 'react';

export default function Portrait({ src, name }) {
    const frame = useRef(null);

    function reset() {
        frame.current.style.setProperty('--offset-x', '0px');
        frame.current.style.setProperty('--offset-y', '0px');
    }

    useEffect(() => {
        const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
        preference.addEventListener('change', reset);
        return () => preference.removeEventListener('change', reset);
    }, []);

    function move(event) {
        const hover = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
        if (event.pointerType === 'touch' || !hover.matches) return;

        const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
        const x = (event.clientX - left) / width - 0.5;
        const y = (event.clientY - top) / height - 0.5;
        frame.current.style.setProperty('--offset-x', `${x * 10}px`);
        frame.current.style.setProperty('--offset-y', `${y * 10}px`);
    }

    return (
        <div className="portrait-block">
            <div className="portrait-frame" ref={frame} onPointerMove={move} onPointerLeave={reset}>
                <img src={src} alt={name} width="320" height="377" fetchPriority="high" />
            </div>
        </div>
    );
}
