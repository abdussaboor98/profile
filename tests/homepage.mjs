import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { profile, projects } from '../src/portfolio.js';

export async function checkHomepage(page) {
    await page.goto('/');
    await page.locator('h1').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('h1').count(), 1);
    const logo = page.getByRole('link', { name: 'Abdus Saboor — Back to top' });
    assert.equal(await logo.getAttribute('href'), '#about');
    assert(await logo.evaluate(el => getComputedStyle(el, '::before').maskImage.includes('/images/logo.svg')));
    assert.equal(await page.locator('.hero-actions .button-primary').getAttribute('href'), '#contact');
    assert.equal(await page.locator('.hero-actions .button-secondary').getAttribute('href'), '#experience');

    await checkMetadataAndAssets(page);
    await checkContacts(page);
    await checkProjects(page);
    await checkExperience(page);
}

async function checkMetadataAndAssets(page) {
    const canonical = 'https://abdussaboor.gaffari.com/';
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), canonical);
    assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), canonical);
    assert(await page.locator('meta[name="description"]').getAttribute('content'));
    assert.equal(await page.locator('link[rel="manifest"]').getAttribute('href'), '/site.webmanifest');
    assert.equal(await page.locator('link[rel="apple-touch-icon"]').getAttribute('href'), '/apple-touch-icon.png');
    for (const icon of ['/favicon.ico', '/favicon-16x16.png', '/favicon-32x32.png']) {
        assert.equal(await page.locator(`link[rel="icon"][href="${icon}"]`).count(), 1);
    }
    assert.match(await page.locator('script[type="module"]').getAttribute('src'), /^\/assets\/.+\.js$/);
    assert.match(await page.locator('link[rel="stylesheet"]').getAttribute('href'), /^\/assets\/.+\.css$/);
    const assets = await page.locator('[src^="/"], link[href^="/"]').evaluateAll(elements =>
        elements.map(el => el.getAttribute('src') || el.getAttribute('href')));
    for (const path of assets) assert((await page.request.get(path)).ok(), `Missing asset: ${path}`);
}

async function checkContacts(page) {
    for (const href of [
        'mailto:abdussaboor@gaffari.com',
        'mailto:gaffari98@gmail.com',
        'tel:+971529178807',
        'https://www.linkedin.com/in/gaffari98/',
    ]) {
        assert.equal(await page.locator(`a[href="${href}"]`).count(), 1, href);
    }
    const links = page.locator('.social-links a');
    assert.equal(await links.count(), profile.links.length);
    for (const link of profile.links) {
        const icon = page.locator(`.social-links a[href="${link.href}"] .social-icon`);
        assert.equal(await icon.count(), 1, link.label);
    }
}

async function checkProjects(page) {
    assert.equal(projects.length, 11);
    assert.equal(projects.filter(project => project.group === 'research').length, 7);
    assert.equal(projects.filter(project => project.group === 'software').length, 4);
    assert.equal(await page.locator('.project-panel').count(), 11);
    for (const project of projects) {
        const words = project.summary.trim().split(/\s+/).length;
        assert(words >= 25 && words <= 45, `${project.id}: summary has ${words} words`);
        assert(project.tags.length >= 4 && project.tags.length <= 6, `${project.id}: tag count`);
        assert.equal(await page.locator(`#${project.group} #project-${project.id}`).count(), 1);
    }

    // The order in the source record differs from the display order.
    const record = await readFile('PROFILE.md', 'utf8');
    const titles = [...record.matchAll(/^### \d+\. (.+)$/gm)].map(([, title]) => title.trim());
    const ids = ['tacit', 'tinyml', 'circuit-sizing', 'fog-computing', 'insurance-fraud', 'sign-language', 'flight-delay'];
    assert.equal(titles.length, ids.length, 'Numbered research titles in PROFILE.md');
    for (const [index, id] of ids.entries()) {
        assert.equal(await page.locator(`#research #title-${id}`).innerText(), titles[index], `Full title for ${id}`);
    }

    const repositories = {
        tacit: 'tacit_bg_music_removal',
        tweetapp: 'tweet-app',
        'stock-market': 'StockView-StockMarketCharting',
        blockchain: 'criminal-loc-blockchain',
    };
    const codeLinks = page.locator('.project-panel a[href^="https://github.com/"]');
    assert.equal(await codeLinks.count(), Object.keys(repositories).length);
    for (const [id, path] of Object.entries(repositories)) {
        const href = `https://github.com/abdussaboor98/${path}`;
        assert.equal(await page.locator(`#project-${id} a[href="${href}"]`).count(), 1, `Code link for ${id}`);
    }
    const tacit = page.locator('#project-tacit');
    assert.match(await tacit.locator('.project-status').innerText(), /^Published in the ICCAI 2026 proceedings/);
    assert(!(await page.locator('body').innerText()).includes('Awaiting publication'));
    const paper = tacit.getByRole('link', { name: 'View paper' });
    assert.equal(await paper.getAttribute('href'), 'https://dl.acm.org/doi/10.1145/3821244.3821336');
}

async function checkExperience(page) {
    const organizations = await page.locator('.experience-entry h3').allInnerTexts();
    assert.deepEqual(organizations, ['American University of Sharjah', 'Cognizant', 'idealabs']);
    const body = await page.locator('body').innerText();
    for (const phrase of [
        'Spring 2025', 'Fall 2025', 'Spring 2026', 'Fall 2026',
        'Programming in C Lab', 'Digital Systems Lab', 'Limited role', 'Training project',
    ]) {
        assert(body.includes(phrase), `Missing ${phrase}`);
    }
    const cognizant = page.locator('.experience-entry').filter({ hasText: 'Cognizant' });
    const progression = cognizant.locator('details.progression');
    const summary = progression.locator('summary');
    assert.equal((await summary.innerText()).trim(), 'Career progression');
    assert.equal(await progression.evaluate(el => el.open), false);
    await summary.press('Enter');
    assert.equal(await progression.evaluate(el => el.open), true);
    const roles = progression.locator('li:visible');
    assert.equal(await roles.count(), 4);
    assert((await roles.last().innerText()).includes('Apr–Jul 2024'));
    await page.keyboard.press('Space');
    assert.equal(await progression.evaluate(el => el.open), false);
}

export async function checkGallery(page) {
    const trigger = page.locator('#project-sign-language button.gallery-trigger');
    const thumbnail = trigger.locator('img[src="/images/jisr-home.webp"]');
    await thumbnail.scrollIntoViewIfNeeded();
    await thumbnail.evaluate(img => img.decode());
    assert(await thumbnail.evaluate(img => img.loading === 'lazy' && img.naturalWidth > 0 && img.clientWidth > 0));
    await trigger.press('Enter');

    const gallery = page.locator('dialog.screenshot-gallery');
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
        const opacity = await image.evaluate(async img => {
            await img.decode();
            const { naturalWidth: width, naturalHeight: height } = img;
            const ctx = new OffscreenCanvas(width, height).getContext('2d');
            ctx.drawImage(img, 0, 0);
            const alpha = (x, y) => ctx.getImageData(x, y, 1, 1).data[3];
            return { background: alpha(0, 0), firstPhone: alpha(width / 8, height / 2) };
        });
        assert.deepEqual(opacity, { background: 0, firstPhone: 255 }, `Transparency for ${item.src}`);
        assert.equal(await image.getAttribute('alt'), item.alt);
        assert((await caption.innerText()).includes(item.caption), `Caption for ${item.src}`);
    }
    await button('Previous screenshot').click();
    assert.equal(await image.getAttribute('src'), screenshots[3].src);
    await page.keyboard.press('ArrowLeft');
    assert.equal(await image.getAttribute('src'), screenshots[2].src);
    await button('Zoom in').click();
    await button('Zoom out').click();
    assert(await button('Zoom in').isVisible());
    await page.keyboard.press('Escape');
    await gallery.waitFor({ state: 'hidden' });
    await page.locator('#project-sign-language .gallery-trigger:focus').waitFor({ timeout: 3000 });
}
