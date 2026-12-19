import assert from 'node:assert/strict';
import { redirectedProjects } from './output.mjs';

const bookmarks = {
    journey: 'experience',
    projects: 'software',
    academics: 'education',
    skills: 'experience',
    highlights: 'experience',
};

async function checkDestination(page, id) {
    await page.waitForURL(`/#${id}`, { timeout: 3000 });
    await page.locator(`#${id}`).waitFor();
    await page.waitForFunction(id => {
        const top = document.getElementById(id).getBoundingClientRect().top;
        const gap = top - document.querySelector('.site-header').getBoundingClientRect().bottom;
        // The last sections may run out of page before they reach the sticky header.
        const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
        return gap >= 0 && (gap <= 45 || (atEnd && top < window.innerHeight));
    }, id, { timeout: 3000 });
}

async function checkActiveLink(page, id) {
    await page.locator(`#navigation a[href="#${id}"][aria-current="location"]`).waitFor({ timeout: 3000 });
}

export async function checkNavigation(page) {
    // Start with a fresh document so the first tab stop is deterministic.
    await page.goto('about:blank');
    await page.goto('/');
    await page.locator('h1').waitFor();
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').innerText(), 'Skip to content');
    await page.keyboard.press('Enter');
    assert.equal(await page.locator(':focus').getAttribute('id'), 'main');
    const missingAnchors = await page.evaluate(() => [...document.querySelectorAll('a[href^="#"]')]
        .map(link => link.hash.slice(1))
        .filter(id => !document.getElementById(id)));
    assert.deepEqual(missingAnchors, []);
    const ids = await page.locator('[id]').evaluateAll(elements => elements.map(el => el.id));
    assert.equal(new Set(ids).size, ids.length, 'Duplicate IDs can break bookmarks');

    for (const id of redirectedProjects) {
        await page.goto(`/projects/${id}/`);
        await checkDestination(page, `project-${id}`);
    }

    for (const [oldId, id] of Object.entries(bookmarks)) {
        // Exercise both opening a saved URL and changing the hash on a running page.
        await page.goto('about:blank');
        await page.goto(`/#${oldId}`);
        await checkDestination(page, id);
        await checkActiveLink(page, id);

        await page.goto('/#about');
        await checkActiveLink(page, 'about');
        await page.evaluate(hash => { window.location.hash = hash; }, oldId);
        await checkDestination(page, id);
        await checkActiveLink(page, id);
    }

    // On tall screens both destinations can share the same final scroll position.
    await page.setViewportSize({ width: 1280, height: 1024 });
    for (const id of ['education', 'contact', 'education']) {
        await page.locator(`#navigation a[href="#${id}"]`).click();
        await page.waitForURL(`/#${id}`);
        await checkActiveLink(page, id);
    }
}

export async function checkMobileMenu(page) {
    const menu = page.getByRole('button', { name: 'Menu' });
    const nav = page.locator('#navigation');
    const contact = nav.locator('a[href="#contact"]');
    assert.equal(await nav.isVisible(), false);
    await menu.click();
    assert.equal(await nav.isVisible(), true);
    await page.keyboard.press('Escape');
    assert.equal(await nav.isVisible(), false);
    assert.equal(await page.locator(':focus').getAttribute('aria-controls'), 'navigation');

    await menu.click();
    await contact.focus();
    await page.keyboard.press('Tab');
    await nav.waitFor({ state: 'hidden', timeout: 3000 });
    const primary = page.locator('.hero-actions .button-primary');
    assert(await primary.evaluate(link => {
        const { x, y, width, height } = link.getBoundingClientRect();
        return link.matches(':focus-visible') && link.contains(document.elementFromPoint(x + width / 2, y + height / 2));
    }), 'Tab past Contact must reveal and focus the first hero action');

    await menu.click();
    await nav.getByRole('link', { name: 'Software' }).click();
    assert.equal(await nav.isVisible(), false);
    assert.equal(await page.locator(':focus').getAttribute('id'), 'software');
    await page.locator('#project-sign-language button.gallery-trigger').click();
    const gallery = page.locator('dialog.screenshot-gallery');
    await gallery.getByRole('button', { name: 'Close gallery' }).click();
    await gallery.waitFor({ state: 'hidden' });
    await page.getByRole('link', { name: 'Abdus Saboor — Back to top' }).click();
    await page.waitForURL('/#about');
    assert.equal(await page.evaluate(() => window.scrollY), 0);

    await page.setViewportSize({ width: 568, height: 320 });
    await menu.click();
    await contact.scrollIntoViewIfNeeded();
    assert(await contact.evaluate(link => {
        const { top, bottom } = link.getBoundingClientRect();
        return window.scrollY === 0 && top >= 0 && bottom <= window.innerHeight;
    }), 'Contact must be reachable inside the landscape menu without moving the page');
    await page.keyboard.press('Escape');
}
