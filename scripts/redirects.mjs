import { mkdir, writeFile } from 'node:fs/promises';

// Keep the three published project URLs usable on a static host.
const formerProjects = ['tacit', 'tinyml', 'sign-language'];

for (const id of formerProjects) {
    const destination = `/#project-${id}`;
    const directory = new URL(`../build/projects/${id}/`, import.meta.url);
    const html = `<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta http-equiv="refresh" content="0;url=${destination}" />
        <link rel="canonical" href="https://abdussaboor.gaffari.com${destination}" />
        <title>Project — Abdus Saboor</title>
    </head>
    <body>
        <p>This project is now on my homepage. <a href="${destination}">View the project</a>.</p>
    </body>
</html>
`;

    await mkdir(directory, { recursive: true });
    await writeFile(new URL('index.html', directory), html);
}
