import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { profile } from '../src/portfolio.js';
import { checkMobileMenu } from './navigation.mjs';

const review = '.impeccable/review';
const desktop = { width: 1440, height: 1000 };
const mobile = { width: 390, height: 844 };

async function checkHero(page) {
    const location = page.locator('.hero .location-label');
    assert(await location.isVisible(), 'Missing hero location');
    assert.equal((await location.innerText()).trim(), profile.location);
    assert(await location.evaluate(label => {
        const { top, bottom } = label.getBoundingClientRect();
        const actions = document.querySelector('.hero-actions').getBoundingClientRect();
        return top >= 0 && top >= actions.bottom && bottom <= window.innerHeight;
    }), 'Location should be visible below the hero actions');
    if (profile.portrait) {
        const image = page.locator('.portrait-frame img');
        assert.equal(await image.getAttribute('src'), profile.portrait);
        assert(await image.evaluate(img => img.complete && img.naturalWidth > 0));
    } else {
        assert.equal(await page.locator('.portrait-frame, .hero img').count(), 0);
    }
}

async function checkPortraitMotion(page) {
    const portrait = page.locator('.portrait-frame');
    const transform = () => portrait.evaluate(el => getComputedStyle(el, '::before').transform);
    const offset = () => portrait.evaluate(el => el.style.getPropertyValue('--offset-x'));
    assert.equal(await transform(), 'none');
    await page.setViewportSize(desktop);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/');
    await portrait.waitFor();
    await page.evaluate(() => document.fonts.ready);
    const box = await portrait.boundingBox();
    await page.mouse.move(box.x + box.width - 10, box.y + 20);
    assert.notEqual(await offset(), '0px');
    await page.mouse.move(0, 0);
    assert.equal(await offset(), '0px');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    assert.equal(await transform(), 'none');
}

async function captureReview(page, device) {
    if (process.env.CAPTURE_REVIEW !== '1') return;
    await mkdir(review, { recursive: true });
    const path = `${review}/${device}`;
    // A previous navigation click can leave a second link highlighted on hover.
    await page.mouse.move(1, 1);
    await page.locator('.gallery-trigger img').evaluate(image => {
        image.loading = 'eager';
        return image.decode();
    });
    await page.screenshot({ path: `${path}.png`, fullPage: true });
    await page.screenshot({ path: `${path}-hero.png` });
    if (device === 'desktop') {
        await page.goto('/#research');
        await page.locator('#navigation a[href="#research"][aria-current="location"]').waitFor();
        await page.screenshot({ path: `${path}-research.png` });
    } else {
        await page.getByRole('button', { name: 'Menu' }).click();
        await page.screenshot({ path: `${path}-menu.png` });
        await page.keyboard.press('Escape');
    }
}

async function checkViewport(page, viewport, columns) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.locator('h1').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await checkHero(page);
    const grid = page.locator('.project-grid').first();
    assert.equal(await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length), columns);
}

async function checkOverflow(page, size) {
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert(fits, `Horizontal overflow at ${size}`);
}

export async function checkResponsiveLayout(page) {
    await checkViewport(page, desktop, 2);
    const research = await page.locator('#research .project-grid').boundingBox();
    const featured = await page.locator('#project-tacit').boundingBox();
    assert(featured.y <= research.y + 1 && Math.abs(featured.width - research.width) < 1,
        'TACIT spans the first research row');
    await captureReview(page, 'desktop');

    for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto('/');
        await page.locator('h1').waitFor();
        await page.evaluate(() => document.fonts.ready);
        await checkOverflow(page, `${width}px`);
    }
    await checkViewport(page, mobile, 1);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
    await captureReview(page, 'mobile');
    await checkMobileMenu(page);
    await page.setViewportSize(mobile);
    await page.addStyleTag({ content: 'html { font-size: 200% }' });
    await checkOverflow(page, '200% root font size');
    if (profile.portrait) await checkPortraitMotion(page);
}
