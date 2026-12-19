import assert from 'node:assert/strict';
import { monitorPage } from './browser.mjs';

function toggle(page, pressed) {
    return page.getByRole('button', { name: 'Dark mode', exact: true, pressed });
}

async function checkPalette(page, mode) {
    const dark = mode === 'dark';
    const root = page.locator('html');
    assert.equal(await root.getAttribute('data-theme'), mode);
    assert.equal(await root.evaluate(el => getComputedStyle(el).colorScheme), mode);
    const paper = await root.evaluate(el => getComputedStyle(el).backgroundColor);
    assert.equal(paper, dark ? 'rgb(17, 25, 21)' : 'rgb(250, 252, 249)');
    const meta = await page.locator('meta[name="theme-color"]').getAttribute('content');
    assert.equal(meta.toLowerCase(), dark ? '#111915' : '#fafcf9');
}

async function checkMode(page, mode) {
    await toggle(page, mode === 'dark').waitFor({ timeout: 3000 });
    await checkPalette(page, mode);
}

export async function checkTheme(page) {
    await page.goto('about:blank');
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await checkMode(page, 'dark');
    await page.emulateMedia({ colorScheme: 'light' });
    await checkMode(page, 'light');
    const preference = () => page.evaluate(() => localStorage.getItem('portfolio-theme'));
    assert.equal(await preference(), null, 'System changes should not save a preference');

    const contact = page.locator('#navigation a[href="#contact"]');
    const link = await contact.boundingBox();
    assert((await toggle(page).boundingBox()).x >= link.x + link.width, 'Desktop toggle follows Contact');
    assert.equal(await toggle(page).evaluate(el => getComputedStyle(el).borderWidth), '1px');
    await contact.press('Tab');
    assert(await toggle(page).evaluate(el => el.matches(':focus-visible')), 'Tab from Contact focuses the toggle');
    await page.keyboard.press('Space');
    await checkMode(page, 'dark');
    assert.equal(await preference(), 'dark');

    // The saved theme must already be visible before React starts.
    await page.route('**/assets/*.js', route => route.fulfill({ contentType: 'text/javascript', body: '' }), { times: 1 });
    await page.reload();
    assert.equal(await page.locator('#root').innerHTML(), '');
    await checkPalette(page, 'dark');
    await page.reload();
    await checkMode(page, 'dark');
    await page.emulateMedia({ colorScheme: 'dark' });

    const other = await page.context().newPage();
    const errors = await monitorPage(other, new URL(page.url()).origin);
    await other.setViewportSize({ width: 320, height: 740 });
    await other.emulateMedia({ colorScheme: 'light' });
    await other.goto('/');
    await checkMode(other, 'dark');
    assert(await other.locator('#navigation').isHidden());
    const { x, width, height } = await toggle(other).boundingBox();
    const menu = await other.getByRole('button', { name: 'Menu' }).boundingBox();
    assert(x + width <= menu.x, 'Compact toggle precedes Menu');
    assert.equal(await toggle(other).evaluate(el => getComputedStyle(el).borderWidth), '0px');
    assert(width >= 44 && height >= 44, 'Theme toggle should be touch accessible');
    await toggle(other).click();
    await checkMode(other, 'light');
    await checkMode(page, 'light');
    assert.equal(await preference(), 'light');

    // The saved choice takes priority until another tab clears site storage.
    await page.emulateMedia({ colorScheme: 'light' });
    await page.emulateMedia({ colorScheme: 'dark' });
    await checkMode(page, 'light');
    await other.evaluate(() => localStorage.clear());
    await checkMode(page, 'dark');

    await other.addInitScript(() => {
        Object.defineProperty(window, 'localStorage', {
            get() { throw new DOMException('Storage blocked', 'SecurityError'); },
        });
    });
    await other.reload();
    await checkMode(other, 'light');
    await toggle(other).click();
    await checkMode(other, 'dark');
    assert.deepEqual(errors, [], 'Theme tab errors');
    await other.close();
}
