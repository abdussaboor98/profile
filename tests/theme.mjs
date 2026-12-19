import assert from 'node:assert/strict';
import { monitorPage } from './browser.mjs';

function toggle(page, pressed) {
    return page.getByRole('button', { name: 'Dark mode', exact: true, pressed });
}

const palettes = {
    light: { paper: '#fafcf9', background: 'rgb(250, 252, 249)', sage: '#eff5ec' },
    dark: { paper: '#181818', background: 'rgb(24, 24, 24)', sage: '#202020' },
    green: { paper: '#111915', background: 'rgb(17, 25, 21)', sage: '#1a251e' },
};

async function checkPalette(page, palette) {
    const mode = palette === 'light' ? 'light' : 'dark';
    const { paper, background, sage } = palettes[palette];
    const root = page.locator('html');
    assert.equal(await root.getAttribute('data-theme'), mode);
    assert.equal(await root.getAttribute('data-palette'), palette === 'green' ? 'green' : null);
    assert.equal(await root.evaluate(el => getComputedStyle(el).colorScheme), mode);
    assert.equal(await root.evaluate(el => getComputedStyle(el).backgroundColor), background);
    assert.equal(await root.evaluate(el => getComputedStyle(el).getPropertyValue('--sage').trim()), sage);
    const meta = await page.locator('meta[name="theme-color"]').getAttribute('content');
    assert.equal(meta.toLowerCase(), paper);
}

async function checkMode(page, palette) {
    await toggle(page, palette !== 'light').waitFor({ timeout: 3000 });
    await checkPalette(page, palette);
}

async function holdToggle(page, expected) {
    await toggle(page).hover();
    await page.mouse.down();
    await page.clock.fastForward(1000);
    await page.mouse.up();
    await checkMode(page, expected);
}

async function checkGalleryLayer(page, palette) {
    const dialog = page.locator('dialog.screenshot-gallery');
    const pageFilter = () => page.locator('#root').evaluate(el => getComputedStyle(el).filter);
    await page.locator('.gallery-trigger').click();
    await dialog.waitFor();
    assert.match(await pageFilter(), /^blur\([1-9]/);
    const shadow = await dialog.evaluate(el => getComputedStyle(el).boxShadow);
    const color = palette === 'light' ? 'rgba(0, 0, 0,' : 'rgba(255, 255, 255,';
    assert(shadow.includes(color), `Unexpected gallery shadow in ${palette} mode`);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    assert.equal(await pageFilter(), 'none');
}

async function checkComparison(page) {
    // Leaving the button before the hold completes cancels the gesture.
    await toggle(page).hover();
    await page.mouse.down();
    await page.mouse.move(1, 1);
    await page.clock.fastForward(1000);
    await page.mouse.up();
    await checkMode(page, 'dark');

    await holdToggle(page, 'green');
    await checkGalleryLayer(page, 'green');
    await toggle(page).focus();
    await page.keyboard.down('Space');
    await page.clock.fastForward(1000);
    await page.keyboard.up('Space');
    await checkMode(page, 'dark');
    assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0, 'Comparison stays in memory');
}

export async function checkTheme(page) {
    await page.goto('about:blank');
    await page.clock.install();
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await checkMode(page, 'dark');
    await checkGalleryLayer(page, 'dark');
    await checkComparison(page);
    await holdToggle(page, 'green');
    await page.emulateMedia({ colorScheme: 'light' });
    await checkMode(page, 'light');
    await checkGalleryLayer(page, 'light');
    await holdToggle(page, 'light');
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
    await holdToggle(page, 'green');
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
    await holdToggle(other, 'green');
    await checkMode(page, 'dark');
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
