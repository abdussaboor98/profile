import { profile } from '../portfolio.js';
import Arrow from './Arrow.jsx';

export default function Footer() {
    return (
        <footer className="site-footer wrap">
            <span>{profile.name}</span>
            <p>Software engineering &amp; applied ML</p>
            <a href="#about">Back to top<Arrow direction="up" /></a>
        </footer>
    );
}
