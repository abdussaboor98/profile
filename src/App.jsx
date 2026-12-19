import { useEffect } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import About from './sections/About.jsx';
import Experience from './sections/Experience.jsx';
import Projects from './sections/Projects.jsx';
import Education from './sections/Education.jsx';
import Contact from './sections/Contact.jsx';

// The original projects were all software projects. The former skills and
// highlights sections are now covered by the experience timeline.
const formerSections = new Map([
    ['journey', 'experience'],
    ['projects', 'software'],
    ['skills', 'experience'],
    ['highlights', 'experience'],
    ['academics', 'education'],
]);

function followBookmark() {
    const hash = window.location.hash.slice(1);
    if (!hash) return;

    const section = formerSections.get(hash);
    if (section) window.history.replaceState(null, '', `#${section}`);
    document.getElementById(section ?? hash)?.scrollIntoView({ behavior: 'instant' });
}

export default function App() {
    useEffect(() => {
        // The initial anchor may have loaded before React rendered its target.
        followBookmark();

        function onHashChange() {
            // Let the browser handle ordinary links and smooth scrolling.
            if (formerSections.has(window.location.hash.slice(1))) followBookmark();
        }

        window.addEventListener('hashchange', onHashChange);
        return () => window.removeEventListener('hashchange', onHashChange);
    }, []);

    return (
        <>
            <a className="skip-link" href="#main">Skip to content</a>
            <Header />
            <main id="main" tabIndex="-1">
                <About />
                <Experience />
                <Projects group="research" title="Research projects" />
                <Projects group="software" title="Software projects" shaded />
                <Education />
                <Contact />
            </main>
            <Footer />
        </>
    );
}
