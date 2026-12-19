import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { firefox } from 'playwright';
import { checkOutput } from './output.mjs';
import { serveBuild, monitorPage } from './browser.mjs';
import { checkHomepage, checkGallery } from './homepage.mjs';
import { checkNavigation } from './navigation.mjs';
import { checkResponsiveLayout } from './layout.mjs';
import { checkTheme } from './theme.mjs';

const root = resolve('build');
await checkOutput(root);

const server = await serveBuild(root);
let browser;
try {
    browser = await firefox.launch({
        headless: true,
        executablePath: process.env.BROWSER_EXECUTABLE_PATH || undefined,
    });
    const context = await browser.newContext({
        baseURL: server.url,
        viewport: { width: 1440, height: 1000 },
        reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = await monitorPage(page, server.url);

    await checkHomepage(page);
    await checkGallery(page);
    await checkNavigation(page);
    await checkResponsiveLayout(page);
    await checkTheme(page);
    assert.deepEqual(errors, [], 'Browser errors');
    await context.close();
    console.log('PASS: public files, portfolio content, links, career progression, gallery, redirects, legacy bookmarks, keyboard navigation, responsive layouts and themes.');
} finally {
    await browser?.close();
    await server.close();
}
