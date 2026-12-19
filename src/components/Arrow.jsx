const paths = {
    right: 'M4 12h15m-6-6 6 6-6 6',
    diagonal: 'M6 18 18 6M6 6h12v12',
    up: 'M12 20V4m-6 6 6-6 6 6',
};

export default function Arrow({ direction = 'right' }) {
    return (
        <svg className="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
            <path d={paths[direction]} />
        </svg>
    );
}
