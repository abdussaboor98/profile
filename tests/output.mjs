import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { profile, projects } from '../src/portfolio.js';

export const redirectedProjects = ['tacit', 'tinyml', 'sign-language'];
const androidIcons = ['/android-chrome-192x192.png', '/android-chrome-512x512.png'];

// Only the site, its published assets and the three compatibility pages can ship.
// This also catches accidental copies of references, archived photos or provenance files.
function expectedFiles() {
    const screenshots = projects.flatMap(project => project.screenshots ?? []);
    const paths = [
        'index.html',
        ...redirectedProjects.map(id => `projects/${id}/index.html`),
        'favicon.ico',
        'favicon-16x16.png',
        'favicon-32x32.png',
        'apple-touch-icon.png',
        'site.webmanifest',
        ...androidIcons.map(path => path.slice(1)),
        'images/logo.svg',
        ...screenshots.map(image => image.src.slice(1)),
        ...profile.links.map(link => `icons/${link.icon}.svg`),
        'icons/LICENSE.txt',
        'manrope-LICENSE.txt',
    ];
    if (profile.portrait) paths.push(profile.portrait.slice(1));
    return new Set(paths);
}

export async function checkOutput(root) {
    const published = new Set();
    const entries = await readdir(root, { recursive: true, withFileTypes: true });
    for (const entry of entries) {
        if (entry.isDirectory()) continue;
        const path = join(entry.parentPath, entry.name);
        const file = relative(root, path).split(sep).join('/');
        assert(entry.isFile(), `Unexpected symlink or special file: ${file}`);
        assert.doesNotMatch(file, /\.(?:pdf|json|md)$/i, `Private file in build: ${file}`);
        if (!/^assets\/[^/]+\.(?:js|css|woff2)$/.test(file)) published.add(file);

        if (/\.(?:html|js|css|webmanifest)$/.test(file)) {
            const source = await readFile(path, 'utf8');
            assert.doesNotMatch(source, /b00105302@|instagram\.com|doi\.org|references\/|dist\/(?:css|js|img)\//i,
                `Private, deferred or legacy content: ${file}`);
        }
    }
    assert.deepEqual(published, expectedFiles(), 'Unexpected or missing public files');

    const logo = await readFile(join(root, 'images/logo.svg'));
    assert.equal(createHash('sha256').update(logo).digest('hex'),
        '040cd1a11186b14ae7f02bd2f2066e5126b56b5f46fbc89ad4b3729b34516b2c', 'Original AS logo');

    const manifest = JSON.parse(await readFile(join(root, 'site.webmanifest'), 'utf8'));
    assert.equal(manifest.name, profile.name);
    assert.deepEqual(manifest.icons.map(icon => icon.src).sort(), androidIcons);

    const html = await readFile(join(root, 'index.html'), 'utf8');
    assert.match(html, /<noscript>[\s\S]*mailto:abdussaboor@gaffari\.com[\s\S]*<\/noscript>/, 'Fallback contact');
    for (const id of redirectedProjects) {
        const redirect = await readFile(join(root, 'projects', id, 'index.html'), 'utf8');
        assert(redirect.includes(`href="/#project-${id}"`), `Missing fallback link for ${id}`);
    }
}
