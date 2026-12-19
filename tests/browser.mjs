import { once } from 'node:events';
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { profile } from '../src/portfolio.js';

const contentTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.woff2': 'font/woff2',
    '.ico': 'image/x-icon',
    '.webmanifest': 'application/manifest+json',
};

// A missing file must return 404. A fallback to the homepage could hide broken redirects.
export async function serveBuild(root) {
    const server = createServer(async (request, response) => {
        try {
            const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
            let path = resolve(root, `.${pathname}`);
            if (path !== root && !path.startsWith(root + sep)) throw new Error('Outside build');
            if ((await stat(path)).isDirectory()) path = resolve(path, 'index.html');

            const file = await readFile(path);
            response.writeHead(200, { 'Content-Type': contentTypes[extname(path)] || 'application/octet-stream' });
            response.end(file);
        } catch {
            response.writeHead(404);
            response.end('Not found');
        }
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    return {
        url: `http://127.0.0.1:${server.address().port}`,
        close: () => new Promise(done => server.close(done)),
    };
}

export async function monitorPage(page, origin) {
    const errors = [];
    await page.route('**/*', route => {
        const url = new URL(route.request().url());
        if (url.origin !== origin) {
            errors.push(`Blocked external request: ${url}`);
            return route.abort();
        }
        if (!profile.portrait && url.pathname === '/images/portrait.webp') {
            errors.push('Disabled portrait was requested');
        }
        return route.continue();
    });
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
        if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', response => {
        if (response.status() >= 400) errors.push(`${response.status()}: ${response.url()}`);
    });
    return errors;
}
