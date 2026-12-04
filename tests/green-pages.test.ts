/**
 * Offline tests of the cross-file Green IT facts: page weight, display size,
 * hidden elements, dead scripts, React effects and delivery chain.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {after, before, test} from 'node:test';
import {
    describeThirdPartyUrl,
    findDeliveryFacts,
    findEffectsWithoutDependencies,
    findHiddenButInitialised,
    findInfiniteAnimations,
    findOversizedImages,
    findUnusedScripts,
    measurePages,
    parseCss
} from '../src/green-pages.ts';
import {buildInventory} from '../src/inventory.ts';
import type {Inventory} from '../src/types.ts';

let root: string;
let inventory: Inventory;

/** A 1×1 PNG header declaring 700×700 pixels, padded to a given weight. */
function png(width: number, height: number, bytes: number): Buffer {
    const buffer = Buffer.alloc(bytes);
    buffer.writeUInt32BE(0x89504e47, 0);
    buffer.writeUInt32BE(0x0d0a1a0a, 4);
    buffer.writeUInt32BE(13, 8);
    buffer.write('IHDR', 12, 'ascii');
    buffer.writeUInt32BE(width, 16);
    buffer.writeUInt32BE(height, 20);

    return buffer;
}

const FILES: Record<string, string> = {
    'views/partials/head.ejs':
        '<link rel="stylesheet" href="/css/style.css">\n<div id="map" class="map"></div>',
    'views/index.ejs': [
        '<%- include("partials/head") %>',
        '<img src="/img/hero.png" alt="">',
        '<% list.forEach(function (m) { %><img src="/img/avatars/<%= m.avatar %>" class="avatar" alt=""><% }) %>',
        '<script src="/js/old.js"></script>',
        '<script src="/js/map.js"></script>'
    ].join('\n'),
    'public/css/style.css': [
        '.avatar { width: 48px; height: 48px; }',
        '.map { display: none; }',
        '@media (max-width: 600px) { .menu { display: none; } }',
        '.pulse { animation: beat 1s infinite; }'
    ].join('\n'),
    'public/js/old.js': 'var OldCarousel = (function () {\n  return {};\n})();',
    'public/js/map.js': 'var map = L.map("map");\nmap.setView([0, 0], 3);',
    'src/List.jsx': [
        'export default function List() {',
        '  useEffect(() => {',
        '    api.get("/items").then((r) => setItems(r.data));',
        '  });',
        '  useEffect(() => {',
        '    api.get("/stats").then((r) => setStats(r.data));',
        '  }, []);',
        '}'
    ].join('\n'),
    Dockerfile: 'FROM node:latest\nCOPY . .\nRUN npm install\nCMD ["npm", "run", "dev"]',
    'nginx.conf': 'server {\n  location /img/ { add_header Cache-Control "no-store"; }\n  gzip off;\n}',
    'package.json': JSON.stringify({name: 'fixture', dependencies: {nodemon: '3.0.0'}})
};

before(() => {
    root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'green-pages-test-')));
    for (const [file, content] of Object.entries(FILES)) {
        fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true});
        fs.writeFileSync(path.join(root, file), content);
    }
    fs.mkdirSync(path.join(root, 'public/img/avatars'), {recursive: true});
    fs.writeFileSync(path.join(root, 'public/img/hero.png'), png(1600, 900, 2 * 1024 * 1024));
    fs.writeFileSync(path.join(root, 'public/img/avatars/a.png'), png(700, 700, 600 * 1024));
    fs.writeFileSync(path.join(root, 'public/img/avatars/b.png'), png(700, 700, 900 * 1024));
    inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
});

after(() => {
    fs.rmSync(root, {recursive: true, force: true});
});

test('the weight of a page follows its includes and counts the heaviest file of a templated image', () => {
    const page = measurePages(inventory).find((weight) => weight.page === 'views/index.ejs');
    assert.ok(page);
    assert.deepEqual(page.includes, ['views/partials/head.ejs']);
    const heaviest = page.heaviest.map((asset) => asset.path);
    assert.deepEqual(heaviest.slice(0, 2), ['public/img/hero.png', 'public/img/avatars/b.png']);
    assert.equal(page.heaviest[1]?.isTemplated, true);
});

test('an image is reported once when it is displayed much smaller than its real size', () => {
    const oversized = findOversizedImages(inventory);
    assert.equal(oversized.length, 1);
    assert.equal(oversized[0]?.intrinsic.width, 700);
    assert.match(oversized[0]?.displayed ?? '', /48px wide/);
    assert.ok((oversized[0]?.ratio ?? 0) > 14);
});

test('CSS rules inside @media are marked as such', () => {
    const menu = parseCss(inventory).find((rule) => rule.selector === '.menu');
    assert.equal(menu?.isInMedia, true);
});

test('an element hidden in CSS but initialised by a script is reported', () => {
    const hidden = findHiddenButInitialised(inventory);
    assert.deepEqual(
        hidden.map((item) => item.name),
        ['.map']
    );
});

test('a loaded script whose names are used nowhere is reported, a script that runs code is not', () => {
    const unused = findUnusedScripts(inventory);
    assert.deepEqual(
        unused.map((item) => item.script),
        ['public/js/old.js']
    );
});

test('only the effect without a dependency array is reported', () => {
    assert.deepEqual(
        findEffectsWithoutDependencies(inventory).map((effect) => effect.line),
        [2]
    );
});

test('infinite animations are listed', () => {
    assert.deepEqual(
        findInfiniteAnimations(inventory).map((rule) => rule.selector),
        ['.pulse']
    );
});

test('delivery chain: Docker, nginx and development tools in dependencies', () => {
    const notes = findDeliveryFacts(inventory).join('\n');
    assert.match(notes, /unpinned tag \(latest\), full base image/);
    assert.match(notes, /single stage build/);
    assert.match(notes, /devDependencies installed in the image/);
    assert.match(notes, /development server/);
    assert.match(notes, /compression disabled/);
    assert.match(notes, /HTTP cache disabled/);
    assert.match(notes, /nodemon is a development tool/);
});

test('third-party URLs are annotated: fonts, trackers, non-minified CDN files', () => {
    assert.match(
        describeThirdPartyUrl(
            'https://fonts.googleapis.com/css2?family=Poppins:wght@100;200;300&family=Caveat'
        ),
        /2 families \(Poppins: 3 weights; Caveat: one weight\)/
    );
    assert.match(describeThirdPartyUrl('https://www.googletagmanager.com/gtag/js?id=G-1'), /tracker/);
    assert.match(
        describeThirdPartyUrl('https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.js'),
        /not minified/
    );
    assert.equal(
        describeThirdPartyUrl('https://cdnjs.cloudflare.com/ajax/libs/jquery/3.4.1/jquery.min.js'),
        ''
    );
});

// Shapes of code reported in the review of the page facts.
test('review cases: templated classes, percentages, selectors, multi-line tags, CSS backgrounds, Docker stages', () => {
    const reviewRoot = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'green-pages-review-')));
    const files: Record<string, string> = {
        'pages/baseball.html':
            '<link rel="stylesheet" href="/css/site.css">\n<img src="/img/photo.png" class="pic {{#if (eq a b)}}active{{/if}}" width="100%">\n<img\n  src="/img/card.png"\n  class="card">\n<img\n  src="/img/avatar.png"\n  class="avatar">',
        'css/site.css':
            '.hero { background: url("../img/bg.png"); }\n.card h2 { height: 24px; }\n.pic { width: 100%; }\n.avatar { width: 48px; }\n@font-face { font-family: F; src: url("../fonts/f.woff2") format("woff2"), url("../fonts/f.ttf") format("truetype"); }',
        Dockerfile:
            'FROM --platform=linux/amd64 node:20-alpine AS base\nFROM base AS deps\nRUN npm ci --omit=dev\nFROM base AS runner\nCMD ["node", "server.js"]',
        '.dockerignore': 'node_modules\n',
        'nginx.conf':
            'server {\n  gzip on;\n  location / {\n    add_header Cache-Control "no-cache";\n  }\n  location ~* \\.(js|css)$ {\n    expires 1y;\n  }\n}'
    };
    try {
        for (const [file, content] of Object.entries(files)) {
            fs.mkdirSync(path.dirname(path.join(reviewRoot, file)), {recursive: true});
            fs.writeFileSync(path.join(reviewRoot, file), content);
        }
        fs.mkdirSync(path.join(reviewRoot, 'img'), {recursive: true});
        fs.writeFileSync(path.join(reviewRoot, 'img/photo.png'), png(1600, 900, 300 * 1024));
        fs.writeFileSync(path.join(reviewRoot, 'img/card.png'), png(400, 300, 60 * 1024));
        fs.writeFileSync(path.join(reviewRoot, 'img/bg.png'), png(1920, 1080, 3 * 1024 * 1024));
        fs.writeFileSync(path.join(reviewRoot, 'img/avatar.png'), png(700, 700, 200 * 1024));
        fs.mkdirSync(path.join(reviewRoot, 'fonts'), {recursive: true});
        fs.writeFileSync(path.join(reviewRoot, 'fonts/f.woff2'), Buffer.alloc(40 * 1024));
        fs.writeFileSync(path.join(reviewRoot, 'fonts/f.ttf'), Buffer.alloc(400 * 1024));
        const review = buildInventory(reviewRoot, {isNpmAuditEnabled: false, isSemgrepEnabled: false});

        // A templated class and width="100%" neither crash nor count as pixels; `.card h2` does not size the img;
        // the avatar written on several lines is found.
        const oversized = findOversizedImages(review);
        assert.deepEqual(
            oversized.map((item) => [item.image, item.line]),
            [['img/avatar.png', 6]]
        );
        // baseball.html is a page (not a "base" template); the multi-line <img> and the CSS background count.
        const page = measurePages(review).find((weight) => weight.page === 'pages/baseball.html');
        assert.ok(page);
        assert.ok(page.localBytes > 3.3 * 1024 * 1024, `measured ${page.localBytes}`);
        // One format of the @font-face is counted (woff2), not the ttf as well.
        assert.ok(page.heaviest.every((asset) => asset.path !== 'fonts/f.ttf'));
        assert.ok(page.localBytes < 3.7 * 1024 * 1024, `measured ${page.localBytes}`);
        // Stage references and --platform are not unpinned images; no-cache on HTML is not a disabled cache.
        const delivery = findDeliveryFacts(review).join('\n');
        assert.doesNotMatch(delivery, /unpinned/);
        assert.doesNotMatch(delivery, /HTTP cache disabled/);
    } finally {
        fs.rmSync(reviewRoot, {recursive: true, force: true});
    }
});

test('a hidden element toggled through a variable is not reported', () => {
    const reviewRoot = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'green-pages-hidden-')));
    try {
        fs.writeFileSync(path.join(reviewRoot, 'style.css'), '#modal { display: none; }');
        fs.writeFileSync(
            path.join(reviewRoot, 'app.js'),
            'const modal = document.getElementById("modal");\nbutton.onclick = () => {\n  modal.style.display = "block";\n};'
        );
        assert.deepEqual(
            findHiddenButInitialised(
                buildInventory(reviewRoot, {isNpmAuditEnabled: false, isSemgrepEnabled: false})
            ),
            []
        );
    } finally {
        fs.rmSync(reviewRoot, {recursive: true, force: true});
    }
});

test('Google Fonts: italic and weight tuples, and the v1 syntax with several families', () => {
    // A templated or badly encoded URL must not throw.
    assert.doesNotThrow(() => describeThirdPartyUrl('https://fonts.googleapis.com/css?family=<%= font %>'));
    assert.doesNotThrow(() => describeThirdPartyUrl('https://fonts.googleapis.com/css?family=Foo%ZZ'));
    assert.match(
        describeThirdPartyUrl('https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,400;0,700;1,400'),
        /Roboto: 3 styles/
    );
    assert.match(
        describeThirdPartyUrl('https://fonts.googleapis.com/css?family=Roboto:400,700|Open+Sans'),
        /2 families \(Roboto: 2 weights; Open Sans: one weight\)/
    );
});
