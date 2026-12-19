import { readFile, readdir, stat, mkdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import assert from 'node:assert/strict';
import { resolve, extname, sep } from 'node:path';
import { firefox } from 'playwright';
import { profile, projects } from '../app/portfolio.js';

const root = resolve('build');
const capture = process.env.CAPTURE_REVIEW === '1';
const review = resolve('.impeccable/review');
const files = [];
async function walk(directory) {
    for (const item of await readdir(directory, { withFileTypes: true })) {
        const path = resolve(directory, item.name);
        assert(!item.isSymbolicLink(), `Unexpected symlink: ${path}`);
        if (item.isDirectory()) await walk(path);
        else {
            assert(!/\.pdf$/i.test(path), 'PDF in public output');
            files.push(path);
        }
    }
}
await walk(root);
if (!profile.portrait) assert(!files.some(file => file.includes('portrait.webp')), 'Archived portrait in public output');
assert.deepEqual(await readFile(resolve(root, 'images/logo.svg')), await readFile(resolve('dist/img/logo.svg')), 'Original AS logo');
const html = await readFile(resolve(root, 'index.html'), 'utf8');
assert(html.includes('name="description"') && html.includes('rel="canonical"'), 'Missing metadata');
for (const file of files.filter(path => /\.(?:html|js)$/.test(path))) {
    const source = await readFile(file, 'utf8');
    assert(!/b00105302@|instagram\.com|doi\.org|references\//.test(source), `Private/deferred content: ${file}`);
}
assert.equal(projects.length, 11);
assert.equal(projects.filter(project => project.group === 'research').length, 7);
assert.equal(projects.filter(project => project.group === 'software').length, 4);
for (const project of projects) {
    const words = project.summary.trim().split(/\s+/).length;
    assert(words >= 25 && words <= 45, `${project.id}: summary has ${words} words`);
    assert(project.tags.length >= 4 && project.tags.length <= 6, `${project.id}: tag count`);
}

async function checkHero(page) {
    const location = page.locator('.hero .location-label');
    assert(await location.isVisible(), 'Missing hero location');
    assert.equal((await location.innerText()).trim(), profile.location);
    assert(await location.evaluate(label => {
        const { top, bottom } = label.getBoundingClientRect();
        return top >= 0 && top >= document.querySelector('.hero-actions').getBoundingClientRect().bottom && bottom <= window.innerHeight;
    }), 'Location should be visible below the hero actions');
    if (profile.portrait) {
        const image = page.locator('.portrait-frame img');
        assert.equal(await image.getAttribute('src'), profile.portrait);
        assert(await image.evaluate(img => img.complete && img.naturalWidth > 0));
    } else {
        assert.equal(await page.locator('.portrait-frame, .hero img').count(), 0);
    }
}

async function checkProjectReferences(page) {
    const record = await readFile('PROFILE.md', 'utf8');
    const titles = [...record.matchAll(/^### \d+\. (.+)$/gm)].map(([, title]) => title.trim());
    const ids = ['tacit', 'tinyml', 'circuit-sizing', 'fog-computing', 'insurance-fraud', 'sign-language', 'flight-delay'];
    assert.equal(titles.length, ids.length, 'Numbered research titles in PROFILE.md');
    for (const [index, id] of ids.entries()) {
        assert.equal(await page.locator(`#research #title-${id}`).innerText(), titles[index], `Full research title for ${id}`);
    }

    const repositories = {
        tacit: 'tacit_bg_music_removal',
        tweetapp: 'tweet-app',
        'stock-market': 'StockView-StockMarketCharting',
        blockchain: 'criminal-loc-blockchain',
    };
    assert.equal(await page.locator('.project-panel a[href^="https://github.com/"]').count(), Object.keys(repositories).length);
    for (const [id, path] of Object.entries(repositories)) {
        assert.equal(await page.locator(`#project-${id} a[href="https://github.com/abdussaboor98/${path}"]`).count(), 1, `Code link for ${id}`);
    }
}

async function checkScreenshots(page, gallery) {
    await gallery.waitFor();
    const image = gallery.locator('.gallery-stage img');
    const caption = gallery.locator('figcaption');
    const button = name => gallery.getByRole('button', { name, exact: true });
    assert.equal(await caption.getAttribute('aria-live'), 'polite');
    const { screenshots } = projects.find(project => project.id === 'sign-language');
    assert.equal(screenshots.length, 5);
    assert.equal(new Set(screenshots.map(item => item.src)).size, 5);
    for (const [index, item] of screenshots.entries()) {
        if (index % 2) await button('Next screenshot').click();
        else if (index) await page.keyboard.press('ArrowRight');
        await gallery.locator(`.gallery-stage img[src="${item.src}"]`).waitFor({ timeout: 3000 });
        await image.evaluate(img => img.decode());
        assert((await caption.innerText()).includes(item.caption), `Caption for ${item.src}`);
    }
    await button('Previous screenshot').click();
    assert.equal(await image.getAttribute('src'), screenshots[3].src);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await image.getAttribute('src'), screenshots[2].src);
    await button('Zoom in').click();
    await button('Zoom out').click();
    assert(await button('Zoom in').isVisible());
}

const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const server = createServer(async (request, response) => {
    try {
        const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        let path = resolve(root, `.${pathname}`);
        if (path !== root && !path.startsWith(root + sep)) throw new Error('Outside build');
        if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');
        response.writeHead(200, { 'Content-Type': mime[extname(path)] || 'application/octet-stream' });
        response.end(await readFile(path));
    } catch {
        response.writeHead(404); response.end('Not found');
    }
});
await new Promise(done => server.listen(0, '127.0.0.1', done));
const url = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
    browser = await firefox.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE_PATH ? { executablePath: process.env.BROWSER_EXECUTABLE_PATH } : {}) });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', route => {
        if (new URL(route.request().url()).origin === url) return route.continue();
        errors.push(`Blocked external request: ${route.request().url()}`);
        return route.abort();
    });
    page.on('request', request => {
        if (!profile.portrait && new URL(request.url()).pathname === '/images/portrait.webp') errors.push('Disabled portrait was requested');
    });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400 && response.url().startsWith(url)) errors.push(`${response.status()}: ${response.url()}`); });
    await page.goto(url);
    await page.locator('h1').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('h1').count(), 1);
    const logo = page.getByRole('link', { name: 'Abdus Saboor — Back to top' });
    assert.equal(await logo.getAttribute('href'), '#about');
    assert(await logo.evaluate(el => getComputedStyle(el, '::before').maskImage.includes('/images/logo.svg')));
    assert.equal(await page.locator('.project-panel').count(), 11);
    assert.deepEqual(await page.locator('.experience-entry h3').allInnerTexts(), ['American University of Sharjah', 'Cognizant', 'idealabs']);
    const body = await page.locator('body').innerText();
    for (const phrase of ['Spring 2025', 'Fall 2025', 'Spring 2026', 'Fall 2026', 'Programming in C Lab', 'Digital Systems Lab', 'Limited role', 'Training project', 'Apr–Jul 2024']) assert(body.includes(phrase), `Missing ${phrase}`);
    const tacit = page.locator('#project-tacit');
    await checkProjectReferences(page);
    assert.match(await tacit.locator('.project-status').innerText(), /^Published in the ICCAI 2026 proceedings/);
    assert(!body.includes('Awaiting publication'));
    assert.equal(await tacit.getByRole('link', { name: 'View paper' }).getAttribute('href'), 'https://dl.acm.org/doi/10.1145/3821244.3821336');
    assert.equal(await page.locator('a[href="mailto:abdussaboor@gaffari.com"]').count(), 1);
    assert.equal(await page.locator('a[href="mailto:gaffari98@gmail.com"]').count(), 1);
    assert.equal(await page.locator('a[href="tel:+971529178807"]').count(), 1);
    assert.equal(await page.locator('a[href="https://www.linkedin.com/in/gaffari98/"]').count(), 1);
    const socialLinks = page.locator('.social-links a');
    assert.equal(await socialLinks.count(), profile.links.length);
    assert(await socialLinks.evaluateAll(links => links.every(link => link.querySelector('.social-icon'))), 'Each social link needs an icon');
    const missingAnchors = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')].map(link => link.hash.slice(1)).filter(id => !document.getElementById(id)));
    assert.deepEqual(missingAnchors, []);
    for (const source of await page.locator('[src^="/"]').evaluateAll(elements => elements.map(element => element.getAttribute('src')))) assert((await page.request.get(url + source)).ok(), source);
    await checkHero(page);
    assert((await page.request.get(`${url}/images/jisr-home.webp`)).ok());
    assert.equal(await page.locator('.project-grid').first().evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), 2);
    const primary = page.locator('.hero-actions .button-primary');
    assert.equal(await primary.getAttribute('href'), '#contact');
    assert.equal(await page.locator('.hero-actions .button-secondary').getAttribute('href'), '#experience');
    const research = await page.locator('#research .project-grid').boundingBox();
    const featured = await tacit.boundingBox();
    assert(featured.y <= research.y + 1 && Math.abs(featured.width - research.width) < 1, 'TACIT spans the first research row');
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').innerText(), 'Skip to content');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator(':focus').getAttribute('id'), 'main');
    await page.evaluate(() => { document.activeElement.blur(); window.scrollTo(0, 0); });
    if (capture) {
        await mkdir(review, { recursive: true });
        await page.screenshot({ path: `${review}/desktop.png`, fullPage: true });
        await page.screenshot({ path: `${review}/desktop-hero.png` });
        await page.goto(`${url}/#research`);
        await page.locator('#research-title').waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: `${review}/desktop-research.png` });
    }
    for (const id of ['tacit', 'tinyml', 'sign-language']) {
        await page.goto(`${url}/projects/${id}/`);
        await page.waitForURL(`${url}/#project-${id}`);
        await page.locator(`#project-${id}`).waitFor();
        await page.waitForFunction(id => {
            const top = document.getElementById(`project-${id}`)?.getBoundingClientRect().top;
            const gap = top - document.querySelector('.site-header').getBoundingClientRect().bottom;
            return gap >= 0 && gap <= 45;
        }, id, { timeout: 3000 });
    }
    const trigger = page.locator('#project-sign-language button.gallery-trigger');
    const gallery = page.locator('dialog.screenshot-gallery');
    const thumbnail = trigger.locator('img[src="/images/jisr-home.webp"]');
    await thumbnail.scrollIntoViewIfNeeded();
    await thumbnail.evaluate(img => img.decode());
    assert(await thumbnail.evaluate(img => img.loading === 'lazy' && img.naturalWidth > 0 && img.clientWidth > 0));
    await trigger.press('Enter');
    await checkScreenshots(page, gallery);
    await page.keyboard.press('Escape');
    await gallery.waitFor({ state: 'hidden' });
    await page.locator('#project-sign-language .gallery-trigger:focus').waitFor({ timeout: 3000 });

    // On tall screens both destinations can share the same final scroll position.
    await page.setViewportSize({ width: 1280, height: 1024 });
    for (const id of ['education', 'contact', 'education']) {
        await page.locator(`#navigation a[href="#${id}"]`).click();
        await page.waitForURL(`${url}/#${id}`);
        await page.locator(`#navigation a[href="#${id}"][aria-current="location"]`).waitFor({ timeout: 3000 });
    }
    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(url);
        await page.locator('h1').waitFor();
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `Overflow at ${width}`);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url);
    await page.locator('h1').waitFor();
    const menu = page.getByRole('button', { name: 'Menu' });
    assert.equal(await page.locator('#navigation').isVisible(), false);
    await menu.click();
    assert.equal(await page.locator('#navigation').isVisible(), true);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('#navigation').isVisible(), false);
    assert.equal(await page.locator(':focus').getAttribute('aria-controls'), 'navigation');
    const contactLink = page.locator('#navigation a[href="#contact"]');
    await menu.click();
    await contactLink.focus();
    await page.keyboard.press('Tab');
    await page.locator('#navigation').waitFor({ state: 'hidden', timeout: 3000 });
    assert(await primary.evaluate(link => {
        const { x, y, width, height } = link.getBoundingClientRect();
        return link.matches(':focus-visible') && link.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    }), 'Tab past Contact must reveal and focus the first hero action');
    await menu.click();
    await page.getByRole('navigation').getByRole('link', { name: 'Software' }).click();
    assert.equal(await page.locator('#navigation').isVisible(), false);
    assert.equal(await page.locator(':focus').getAttribute('id'), 'software');
    await trigger.click();
    await gallery.getByRole('button', { name: 'Close gallery' }).click();
    await gallery.waitFor({ state: 'hidden' });
    await logo.click();
    await page.waitForURL(`${url}/#about`);
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    assert.equal(await page.locator('.project-grid').first().evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), 1);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
    if (profile.portrait) assert.equal(await page.locator('.portrait-frame').evaluate(el => getComputedStyle(el, '::before').transform), 'none');
    await page.goto(url);
    await page.locator('h1').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await checkHero(page);
    if (capture) {
        await page.screenshot({ path: `${review}/mobile.png`, fullPage: true });
        await page.screenshot({ path: `${review}/mobile-hero.png` });
        await menu.click();
        await page.screenshot({ path: `${review}/mobile-menu.png` });
        await page.keyboard.press('Escape');
    }
    await page.setViewportSize({ width: 568, height: 320 });
    await menu.click();
    await contactLink.scrollIntoViewIfNeeded();
    assert(await contactLink.evaluate(link => {
        const { top, bottom } = link.getBoundingClientRect();
        return window.scrollY === 0 && top >= 0 && bottom <= window.innerHeight;
    }), 'Contact must be reachable inside the landscape menu without moving the page');
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addStyleTag({ content: 'html { font-size: 200% }' });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'Overflow at 200% root font size');
    if (profile.portrait) {
        await page.setViewportSize({ width: 1440, height: 1000 });
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto(url);
        const portrait = page.locator('.portrait-frame');
        await portrait.waitFor();
        await page.evaluate(() => document.fonts.ready);
        const box = await portrait.boundingBox();
        await page.mouse.move(box.x + box.width - 10, box.y + 20);
        assert.notEqual(await portrait.evaluate(el => el.style.getPropertyValue('--offset-x')), '0px');
        await page.mouse.move(0, 0);
        assert.equal(await portrait.evaluate(el => el.style.getPropertyValue('--offset-x')), '0px');
        await page.emulateMedia({ reducedMotion: 'reduce' });
        assert.equal(await portrait.evaluate(el => getComputedStyle(el, '::before').transform), 'none');
    }
    assert.deepEqual(errors, [], 'Browser errors');
    await context.close();
    console.log(`PASS: 11 projects, research titles, repository links, Jisr gallery, contacts, factual boundaries, redirects, local assets, keyboard/menu behavior, responsive layout, enlarged text, reduced motion, ${profile.portrait ? 'portrait interaction' : 'portrait disabled'}, and browser errors.`);
} finally {
    await browser?.close();
    await new Promise(done => server.close(done));
}
