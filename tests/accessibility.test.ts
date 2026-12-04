/**
 * Offline tests of the accessibility pre-scan.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {after, before, test} from 'node:test';
import {contrastRatio, formatAccessibilityScan, parseColor, scanAccessibility} from '../src/accessibility.ts';
import type {RepoFile} from '../src/types.ts';

const FILES: Record<string, string> = {
    'views/partials/header.ejs': [
        '<!DOCTYPE html>',
        '<html>',
        '<head><title>Shop</title></head>',
        '<body>',
        '<header class="top"><nav><a href="/"><i class="fa fa-home"></i></a></nav></header>'
    ].join('\n'),
    'views/index.ejs': [
        '<%- include("partials/header") %>',
        '<main>',
        '  <h1>Welcome</h1>',
        '  <h3>Offers</h3>',
        '  <label for="q">Search</label>',
        '  <input id="q" name="q">',
        '  <input name="city" placeholder="City">',
        '  <label>Email <input type="email" name="email" autocomplete="email"></label>',
        '  <input type="hidden" name="token">',
        '  <img src="/img/<%= item.photo %>">',
        '  <img src="/img/deco.png" alt="">',
        '  <div class="card" onclick="open()">Open</div>',
        '  <iframe src="https://maps.example.com/embed?key=SECRET123"></iframe>',
        '</main>',
        '<%- include("partials/footer") %>'
    ].join('\n'),
    'views/partials/footer.ejs': '<footer><p>Footer</p></footer>\n</body>\n</html>',
    'public/style.css': [
        ':root { --muted: #aaaaaa; }',
        'body { background: #ffffff; color: #222; }',
        '.top { background: #2e7d32; }',
        '.top nav a { color: #ffffff; }',
        '.muted { color: var(--muted); }',
        '.button { color: #fff; background: #8bc34a; }',
        '.title { color: #767676; font-size: 32px; }',
        'button:focus { outline: none; }'
    ].join('\n')
};

let root: string;

function repoFiles(): RepoFile[] {
    return Object.entries(FILES).map(([filePath, content]) => ({
        path: filePath,
        bytes: Buffer.byteLength(content),
        isBinary: false,
        lineCount: content.split('\n').length,
        isGenerated: false,
        isGitTracked: true
    }));
}

before(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-test-'));
    for (const [filePath, content] of Object.entries(FILES)) {
        fs.mkdirSync(path.join(root, path.dirname(filePath)), {recursive: true});
        fs.writeFileSync(path.join(root, filePath), content);
    }
});

after(() => fs.rmSync(root, {recursive: true, force: true}));

test('contrast ratios match the WCAG reference values', () => {
    const white = parseColor('#fff')!;
    assert.equal(contrastRatio(parseColor('#000')!, white).toFixed(2), '21.00');
    assert.equal(contrastRatio(parseColor('#767676')!, white).toFixed(2), '4.54');
    assert.equal(contrastRatio(parseColor('rgb(119, 119, 119)')!, white).toFixed(2), '4.48');
    assert.deepEqual(parseColor('white'), [255, 255, 255]);
    assert.equal(parseColor('rgba(0, 0, 0, 0.5)'), null, 'a translucent color has no fixed contrast');
    assert.equal(parseColor('transparent'), null);
});

test('a page is assembled with its EJS includes and its outline is computed', () => {
    const scan = scanAccessibility(root, repoFiles());
    assert.equal(scan.pages.length, 1, 'partials are not pages');
    const [page] = scan.pages;
    assert.deepEqual(page.files, [
        'views/index.ejs',
        'views/partials/header.ejs',
        'views/partials/footer.ejs'
    ]);
    assert.equal(page.lang, null);
    assert.equal(page.htmlTag, 'views/partials/header.ejs:2');
    assert.equal(page.title, 'Shop');
    assert.deepEqual(page.landmarks, ['header', 'nav', 'main', 'footer']);
    assert.equal(page.h1Count, 1);
    assert.deepEqual(
        page.headings.map((heading) => heading.level),
        [1, 3]
    );
    assert.equal(page.hasSkipLink, false);
});

test('elements without an accessible name are listed with their line', () => {
    const scan = scanAccessibility(root, repoFiles());
    const found = scan.facts.map((fact) => `${fact.file}:${fact.line} ${fact.check}`);
    assert.ok(found.includes('views/index.ejs:7 form field without label'), 'placeholder only');
    assert.ok(!found.some((fact) => fact.startsWith('views/index.ejs:6 ')), 'label for');
    assert.ok(!found.some((fact) => fact.startsWith('views/index.ejs:8 ')), 'wrapping label');
    assert.ok(!found.some((fact) => fact.startsWith('views/index.ejs:9 ')), 'hidden field');
    assert.ok(found.includes('views/index.ejs:10 img without alt'));
    assert.ok(!found.some((fact) => fact.startsWith('views/index.ejs:11 ')), 'decorative image with alt=""');
    assert.ok(found.includes('views/index.ejs:12 clickable non-interactive element'));
    assert.ok(found.includes('views/index.ejs:13 iframe without title'));
    assert.ok(found.includes('views/partials/header.ejs:5 a without accessible name'));
    assert.ok(found.includes('public/style.css:8 focus indicator removed'));
});

test('contrast uses the rule, ancestor or page background and the large text threshold', () => {
    const scan = scanAccessibility(root, repoFiles());
    const bySelector = new Map(scan.contrasts.map((contrast) => [contrast.selector, contrast]));
    assert.ok(!bySelector.has('.top nav a'), 'white on the green of the ancestor .top passes');
    assert.equal(bySelector.get('.muted')?.backgroundSource, 'page', 'variable resolved, page background');
    assert.equal(bySelector.get('.muted')?.ratio, 2.32);
    assert.equal(bySelector.get('.button')?.backgroundSource, 'rule');
    assert.ok(!bySelector.has('.title'), '4.54:1 passes, and large text only needs 3:1');
});

test('the pre-scan text does not quote URL query strings', () => {
    const text = formatAccessibilityScan(scanAccessibility(root, repoFiles())).join('\n');
    assert.ok(text.includes('https://maps.example.com/embed?…'));
    assert.ok(!text.includes('SECRET123'));
    assert.ok(text.includes('MISSING (views/partials/header.ejs:2)'));
});

test('content replaced by a script without aria-live, and motion without reduced motion, are listed', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-dynamic-'));
    try {
        const files: Record<string, string> = {
            'index.html': [
                '<html lang="en"><body><main>',
                '<p id="results"></p>',
                '<p id="status" role="status"></p>',
                '<div id="live" aria-live="polite"></div>',
                '</main></body></html>'
            ].join('\n'),
            'app.js': [
                'document.getElementById("results").innerHTML = html;',
                'document.getElementById("status").textContent = "Saved";',
                '$("#live").text("Updated");',
                'window.addEventListener("scroll", function () { card.style.opacity = 0.3; });'
            ].join('\n'),
            'style.css': '.card { transition: transform 0.2s; }'
        };
        for (const [filePath, content] of Object.entries(files)) {
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        const repoFiles = Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
        const found = scanAccessibility(directory, repoFiles).facts.map(
            (fact) => `${fact.file}:${fact.line} ${fact.check}`
        );
        assert.ok(found.includes('index.html:2 dynamic content not announced'));
        assert.ok(!found.some((fact) => fact.startsWith('index.html:3 ')), 'role="status" is announced');
        assert.ok(!found.some((fact) => fact.startsWith('index.html:4 ')), 'aria-live is announced');
        assert.ok(found.includes('style.css:1 motion without prefers-reduced-motion'));
        assert.ok(found.includes('app.js:4 motion without prefers-reduced-motion'));
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('writes through a variable and information carried by color only are listed', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-color-'));
    try {
        const files: Record<string, string> = {
            'seats.ejs': [
                '<div id="seats">',
                "<% for (let i = 0; i < 4; i++) { %><span class=\"<%= i < free ? 'seat free' : 'seat taken' %>\"></span><% } %>",
                '</div>',
                '<p class="error"></p>',
                '<span class="seat free" aria-label="Free seat"></span>',
                '<p class="error">Invalid city</p>'
            ].join('\n'),
            'map.js': [
                'var zone = document.getElementById("seats");',
                'setInterval(function () {',
                '  zone.querySelectorAll(".seat").forEach(function (seat) { seat.className = "seat taken"; });',
                '}, 2000);'
            ].join('\n'),
            'mail.html':
                '<table><tr>\n<td style="color:#bbbbbb;font-size:10px">Unsubscribe</td>\n</tr></table>',
            'style.css': [
                '.seat.free { background: #4caf50; }',
                '.seat.taken { background-color: #e53935; }',
                '.error { height: 4px; background: #e53935; }',
                '.legal { font-size: 0.75rem; }',
                '.note { font-size: 0.875rem; }'
            ].join('\n')
        };
        for (const [filePath, content] of Object.entries(files)) {
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        const repoFiles = Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
        const scan = scanAccessibility(directory, repoFiles);
        const found = scan.facts.map((fact) => `${fact.file}:${fact.line} ${fact.check}`);
        assert.ok(found.includes('mail.html:2 small text'), 'inline style attribute');
        const inline = scan.contrasts.find((contrast) => contrast.selector === 'td[style]');
        assert.equal(inline?.file, 'mail.html');
        assert.equal(inline?.ratio, 1.92);
        assert.ok(found.includes('seats.ejs:1 dynamic content not announced'), 'write through a variable');
        assert.ok(found.includes('seats.ejs:2 information conveyed by color only'), 'classes in a template');
        assert.ok(found.includes('seats.ejs:4 information conveyed by color only'), 'empty colored bar');
        assert.ok(
            !found.some((fact) => fact.startsWith('seats.ejs:5 ')),
            'aria-label gives a text alternative'
        );
        assert.ok(!found.some((fact) => fact.startsWith('seats.ejs:6 ')), 'the element has text');
        assert.ok(found.includes('style.css:4 small text'), '0.75rem is 12px');
        assert.ok(!found.some((fact) => fact.startsWith('style.css:5 ')), '0.875rem is readable');
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('inline styles take the background of the element around them, quotes and comments included', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-inline-'));
    try {
        const files: Record<string, string> = {
            'mail.html': [
                '<table><tr>',
                '<td style="background:#222222">',
                '<span style="color:#ffffff">White on dark</span>',
                '<a style="color:#444444">Dark on dark</a>',
                '</td>',
                '<td bgcolor="#222222"><b style="color:#ffffff">White on bgcolor</b></td>',
                '<td style="color:#ffffff">White on the page</td>',
                '<td><i style="font-family:\'Arial\';color:#bbbbbb;font-size:10px">Quoted family</i></td>',
                '<!-- <em style="color:#bbbbbb;font-size:10px">Removed</em> -->',
                '</tr></table>'
            ].join('\n'),
            'style.css': ['.hidden { font-size: 0px; }', '.caption { font: bold 10px Arial; }'].join('\n')
        };
        for (const [filePath, content] of Object.entries(files)) {
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        const repoFiles = Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
        const scan = scanAccessibility(directory, repoFiles);
        const contrasts = new Map(scan.contrasts.map((contrast) => [contrast.line, contrast]));
        assert.deepEqual(
            [...contrasts.keys()].sort(),
            [4, 7, 8],
            'lines 3 and 6 are readable, line 9 is a comment'
        );
        assert.equal(contrasts.get(4)?.background, '#222222');
        assert.equal(contrasts.get(4)?.backgroundSource, 'ancestor td[style]');
        assert.equal(contrasts.get(7)?.ratio, 1);
        assert.equal(contrasts.get(8)?.ratio, 1.92);
        const found = scan.facts.map((fact) => `${fact.file}:${fact.line} ${fact.check}`);
        assert.ok(found.includes('mail.html:8 small text'), 'a quoted font family does not hide the rule');
        assert.ok(!found.some((fact) => fact.startsWith('mail.html:9 ')), 'commented markup is skipped');
        assert.ok(!found.includes('style.css:1 small text'), 'a size of 0 hides the text');
        const caption = scan.facts.find((fact) => fact.file === 'style.css' && fact.line === 2);
        assert.equal(caption?.check, 'small text');
        assert.ok(!caption?.detail.includes('16px base'), 'a size in px is not converted');
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('timers that update the page, charts without text alternative, and React components', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-react-'));
    try {
        const files: Record<string, string> = {
            'Banner.jsx': [
                'import {useEffect, useState} from "react";',
                'export default function Banner() {',
                '  useEffect(() => { const t = setInterval(() => setIndex((i) => i + 1), 3000); }, []);',
                '  useEffect(() => { setInterval(refresh, REFRESH_MS); }, []);',
                '  useEffect(() => { setInterval(poll, 60 * 1000); }, []);',
                '  return <IconButton onClick={next} />;',
                '}'
            ].join('\n'),
            'config.js': 'export const REFRESH_MS = 5000;',
            'Stats.jsx': [
                'import {Bar} from "react-chartjs-2";',
                'const data = {datasets: [{backgroundColor: ["#e8f1fb", "#0b4f7c"]}]};',
                'export default function Stats() {',
                '  return <div><Bar data={data} /><Bar data={data} aria-label="Visits per month" /></div>;',
                '}'
            ].join('\n'),
            'job.js': 'setInterval(sendReminders, 1000);'
        };
        for (const [filePath, content] of Object.entries(files)) {
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        const repoFiles = Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
        const facts = scanAccessibility(directory, repoFiles).facts;
        const found = facts.map((fact) => `${fact.file}:${fact.line} ${fact.check}`);
        assert.ok(found.includes('Banner.jsx:3 content updated automatically'), 'literal delay');
        assert.ok(found.includes('Banner.jsx:4 content updated automatically'), 'constant from another file');
        assert.ok(
            !found.some((fact) => fact.startsWith('Banner.jsx:5 ')),
            'a one-minute refresh is not reported'
        );
        assert.ok(!found.some((fact) => fact.startsWith('Banner.jsx:6 ')), 'a component is not an element');
        assert.ok(!found.some((fact) => fact.startsWith('job.js')), 'a server job does not touch the page');
        const charts = facts.filter((fact) => fact.check === 'chart without text alternative');
        assert.equal(charts.length, 1, 'the labelled chart is not reported');
        assert.ok(charts[0].detail.includes('#e8f1fb') && !charts[0].detail.includes('#0b4f7c'));
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('reads, reused variable names and unrelated writes are not dynamic updates', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-alias-'));
    try {
        const files: Record<string, string> = {
            'page.html': [
                '<p id="first">a</p>',
                '<p id="second">b</p>',
                '<p id="read">c</p>',
                '<form id="form"><input></form>',
                '<ul id="list"></ul>',
                '<p id="query">d</p>'
            ].join('\n'),
            'app.js': [
                'function one() { var el = document.getElementById("first"); console.log(el.id); }',
                'function two() { var el = document.getElementById("second"); el.textContent = "new"; }',
                'var read = document.getElementById("read");',
                'if (read.classList.contains("open") || read.className === "x") { console.log(1); }',
                'var form = document.getElementById("form");',
                'var value = form.querySelector("input").value;',
                'other.textContent = value;',
                'var list = document.getElementById("list");',
                'var items = list.querySelectorAll("li");',
                'items.forEach(function (item) { item.classList.toggle("done"); });',
                'const query = document.querySelector("#query");',
                'query.innerHTML += "more";'
            ].join('\n')
        };
        for (const [filePath, content] of Object.entries(files)) {
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        const repoFiles = Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
        const found = scanAccessibility(directory, repoFiles)
            .facts.filter((fact) => fact.check === 'dynamic content not announced')
            .map((fact) => `${fact.file}:${fact.line} ${fact.detail.match(/\(([^)]*)\)/)?.[1]}`);
        assert.deepEqual(found, ['page.html:2 app.js:2', 'page.html:5 app.js:10', 'page.html:6 app.js:12']);
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('color only: static and template classes are combined, containers and decoration are skipped', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-classes-'));
    try {
        const files: Record<string, string> = {
            'page.ejs': [
                "<span class=\"seat <%= free ? 'free' : 'taken' %>\"></span>",
                '<div id="app" class="panel"></div>',
                '<div class="bar" role="presentation"></div>',
                '<div class="bar"></div>'
            ].join('\n'),
            'app.js': 'document.getElementById("app").innerHTML = "<p>loaded</p>";',
            'style.css': [
                '.seat.free { background: #4caf50; }',
                '.seat.taken { background: #e53935; }',
                '.panel { background: #ffffff; }',
                '.bar { background: #e53935; }'
            ].join('\n')
        };
        for (const [filePath, content] of Object.entries(files)) {
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        const repoFiles = Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
        const found = scanAccessibility(directory, repoFiles)
            .facts.filter((fact) => fact.check === 'information conveyed by color only')
            .map((fact) => fact.line);
        assert.deepEqual(found, [1, 4]);
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('chart series, decorative canvases, commented timers and homonym delays are not reported', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-charts-'));
    try {
        const files: Record<string, string> = {
            'Sales.jsx': [
                'import {BarChart, Bar, LineChart, Line} from "recharts";',
                'export default function Sales() {',
                '  return <div>',
                '    <BarChart data={d} aria-label="Sales"><Bar dataKey="a" fill="#e8f1fb" /></BarChart>',
                '    <LineChart data={d}><Line dataKey="a" stroke="#e8f1fb" /><Line dataKey="b" stroke="#0b4f7c" /></LineChart>',
                '    <svg><path fill="#ffffff" /></svg>',
                '  </div>;',
                '}'
            ].join('\n'),
            'Visits.tsx': [
                'import {Bar, Line} from "react-chartjs-2";',
                'const chart = useRef<Line>(null);',
                'const data = {datasets: [{backgroundColor: "rgba(54, 162, 235, 0.2)"}]};',
                'export default function Visits() {',
                '  return <div>',
                '    <Bar data={data} options={{plugins: {legend: {display: false}}}} />',
                '    <Bar data={data} fallbackContent={<p>Visits per month</p>} />',
                '    <canvas ref={ref} />',
                '  </div>;',
                '}'
            ].join('\n'),
            'page.html': [
                '<canvas id="confetti" aria-hidden="true"></canvas>',
                '<canvas id="chart"></canvas>',
                '<canvas id="legacy">Visits per month: 12, 15, 9</canvas>'
            ].join('\n'),
            'page.js': [
                'const settings = {delay: 60000};',
                'document.title = "Scores";',
                'setInterval(refresh, settings.delay);',
                '// setInterval(oldRefresh, 1000);',
                '/* setInterval(oldRefresh, 1000); */',
                'fetch("http://example.org"); setInterval(tick);',
                'setInterval(poll, POLL_MS);',
                'setInterval(sync, timeout);'
            ].join('\n'),
            'constants.ts': 'export const POLL_MS: number = 2000;\nexport const animation = {delay: 300};',
            'a.js': 'const timeout = 500;',
            'b.js': 'const timeout = 30000;'
        };
        for (const [filePath, content] of Object.entries(files)) {
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        const repoFiles = Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
        const facts = scanAccessibility(directory, repoFiles).facts;
        const charts = facts
            .filter((fact) => fact.check === 'chart without text alternative')
            .map((fact) => `${fact.file}:${fact.line}`);
        assert.deepEqual(charts, ['page.html:2', 'Sales.jsx:5', 'Visits.tsx:6', 'Visits.tsx:8']);
        const detail = (location: string) =>
            facts.find((fact) => `${fact.file}:${fact.line}` === location && fact.check.startsWith('chart'))!
                .detail;
        assert.ok(detail('Sales.jsx:5').includes('<LineChart> draws a chart in an SVG'));
        assert.ok(detail('Sales.jsx:5').includes('#e8f1fb'), 'pale series color');
        assert.ok(
            !detail('Sales.jsx:5').includes('#ffffff'),
            'the color of another svg is not a series color'
        );
        assert.ok(!detail('Sales.jsx:5').includes('#0b4f7c'));
        assert.ok(detail('Visits.tsx:6').includes('rgba(54, 162, 235, 0.2)'), 'translucent color on white');
        const timers = facts
            .filter((fact) => fact.check === 'content updated automatically')
            .map((fact) => `${fact.file}:${fact.line} ${/setInterval runs (.*?):/.exec(fact.detail)![1]}`);
        assert.deepEqual(timers, [
            'page.js:6 with no delay',
            'page.js:7 every 2 s',
            'page.js:8 with the delay "timeout"'
        ]);
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('personal data fields without autocomplete and links that open a new window without warning', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-autocomplete-'));
    try {
        const files: Record<string, string> = {
            'signup.html': [
                '<form>',
                '<input type="text" name="nom">',
                '<input type="text" name="prenom">',
                '<input type="email" name="contact" autocomplete="email">',
                '<input type="tel" name="numero">',
                '<input type="text" name="ville" placeholder="Departure city">',
                '<input type="search" name="q">',
                '</form>'
            ].join('\n'),
            'contact.html': '<input type="text" id="contact-nom" name="contact-nom">',
            'inscription.html': '<input type="password" name="mdp">',
            'login.html': '<input type="password" name="password">\n<input name="userName">',
            'account.html': [
                '<input type="password" name="old_password">',
                '<input type="password" name="password">',
                '<input type="password" name="password_confirm">',
                '<input name="user_prenom">',
                '<input name="user_nom">',
                '<textarea name="adresse"></textarea>'
            ].join('\n'),
            'product.html': [
                '<input name="company_name">',
                '<input name="file-name">',
                '<input name="search-name">'
            ].join('\n'),
            'App.jsx': 'export default () => <a href="https://f.example" target={"_blank"}>F</a>;',
            'links.html': [
                '<a href="https://a.example" target="_blank">Partners</a>',
                '<a href="https://b.example" target="_blank">Bus 21<span class="sr-only"> (nouvelle fenêtre)</span></a>',
                '<a href="https://c.example" target="_blank" aria-label="Map (opens in a new tab)"><i class="icon"></i></a>',
                '<a href="/about">About</a>',
                '<a href="https://d.example" target="_blank">Découvre une sélection</a>',
                '<a href="https://e.example" target="_blank"><abbr title="Portable Document Format">PDF</abbr> (new tab)</a>'
            ].join('\n')
        };
        for (const [filePath, content] of Object.entries(files)) {
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        const repoFiles = Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
        const facts = scanAccessibility(directory, repoFiles).facts;
        const autocomplete = new Map(
            facts
                .filter((fact) => fact.check === 'personal data field without autocomplete')
                .map((fact) => [
                    `${fact.file}:${fact.line}`,
                    /autocomplete="([\w-]+)"/.exec(fact.detail)?.[1]
                ])
        );
        assert.equal(autocomplete.get('signup.html:2'), 'family-name', 'nom next to prenom');
        assert.equal(autocomplete.get('signup.html:3'), 'given-name');
        assert.ok(!autocomplete.has('signup.html:4'), 'autocomplete is set');
        assert.equal(autocomplete.get('signup.html:5'), 'tel', 'from the type');
        assert.ok(!autocomplete.has('signup.html:6'), 'a search criterion is not personal data');
        assert.ok(!autocomplete.has('signup.html:7'));
        assert.equal(autocomplete.get('contact.html:1'), 'name', 'nom alone is the full name');
        assert.equal(autocomplete.get('inscription.html:1'), 'new-password', 'a sign-up page');
        assert.equal(autocomplete.get('login.html:1'), 'current-password');
        assert.equal(autocomplete.get('login.html:2'), 'username');
        assert.equal(autocomplete.get('account.html:1'), 'current-password', 'the old password');
        assert.equal(autocomplete.get('account.html:2'), 'new-password', 'several password fields');
        assert.equal(autocomplete.get('account.html:3'), 'new-password');
        assert.equal(autocomplete.get('account.html:4'), 'given-name');
        assert.equal(autocomplete.get('account.html:5'), 'family-name', 'prefixed nom next to prenom');
        assert.equal(autocomplete.get('account.html:6'), 'street-address', 'a textarea');
        assert.ok(
            ![...autocomplete.keys()].some((key) => key.startsWith('product.html')),
            'a name that is not a person name'
        );
        const newWindow = facts
            .filter((fact) => fact.check === 'new window not announced')
            .map((fact) => `${fact.file}:${fact.line}`);
        assert.deepEqual(
            newWindow.sort(),
            ['App.jsx:1', 'links.html:1', 'links.html:5'],
            'warned in hidden text or aria-label'
        );
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('a title shared by several pages, a single-page app title, and toggles shown only visually', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-title-'));
    const write = (files: Record<string, string>) => {
        fs.rmSync(directory, {recursive: true, force: true});
        for (const [filePath, content] of Object.entries(files)) {
            fs.mkdirSync(path.join(directory, path.dirname(filePath)), {recursive: true});
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        return Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
    };
    const titleFacts = (files: RepoFile[]) =>
        scanAccessibility(directory, files)
            .facts.filter((fact) => fact.check === 'same title on several pages')
            .map((fact) => `${fact.file}:${fact.line}`);
    const spa = {
        'index.html':
            '<html lang="en"><head><title>Agenda</title></head><body><div id="root"></div></body></html>',
        '404.html': '<html lang="en"><head><title>Not found</title></head><body><h1>404</h1></body></html>',
        'App.jsx': 'export default () => <main><svg><title>Logo</title></svg></main>;',
        'data.js': 'export const events = [{title: "Concert"}];'
    };
    try {
        const site = write({
            'partials/head.ejs': '<html lang="en">\n<head><title>Shop</title></head>\n<body>',
            'home.ejs': '<%- include("partials/head") %>\n<main><h1>Home</h1></main></body></html>',
            'cart.ejs': '<%- include("partials/head") %>\n<main><h1>Cart</h1></main></body></html>',
            'about.html':
                '<html lang="en"><head><title>About - Shop</title></head><body><h1>About</h1></body></html>',
            'item.ejs':
                '<html lang="en"><head><title><%= item.name %></title></head><body><h1>x</h1></body></html>'
        });
        assert.deepEqual(
            titleFacts(site),
            ['partials/head.ejs:2'],
            'distinct and template titles are not reported'
        );

        assert.deepEqual(
            titleFacts(write(spa)),
            ['index.html:1'],
            'a 404 page, a data title and an SVG title do not hide the problem'
        );
        assert.deepEqual(
            titleFacts(write({...spa, 'title.js': 'useEffect(() => { document.title = view; });'})),
            []
        );
        assert.deepEqual(
            titleFacts(write({...spa, 'router.js': 'const routes = [{path: "/", meta: {title: "Home"}}];'})),
            [],
            'a route meta title'
        );

        const app = write({
            'App.jsx': [
                'export default function App() {',
                '  return <nav>',
                '    <div className={view === "a" ? "tab active" : "tab"} onClick={() => setView("a")}>A</div>',
                '    <button className={view === "b" ? "on" : ""} aria-current={view === "b"} onClick={b}>B</button>',
                '    <IconButton icon={liked ? "fa-solid fa-heart" : "fa-regular fa-heart"} onClick={toggle} />',
                '    <IconButton icon={liked ? "a" : "b"} aria-pressed={liked} onClick={toggle} />',
                '    <button className={isMobile ? "btn-sm" : "btn-lg"} onClick={go}>Go</button>',
                '    <button className={loading ? "btn loading" : "btn"} disabled={loading} onClick={send}>Send</button>',
                '    <button className={theme?.button ?? "a:b"} onClick={go}>Theme</button>',
                '    <button className={`tab ${active ? "on" : ""}`} onClick={pick}>Tab</button>',
                '    <button className={liked ? "on" : "off"} onClick={toggle}>{liked ? "Remove favorite" : "Add favorite"}</button>',
                '  </nav>;',
                '}'
            ].join('\n'),
            'Like.vue':
                '<template>\n<button :class="liked ? \'on\' : \'off\'" @click="toggle">Like</button>\n</template>'
        });
        const toggles = scanAccessibility(directory, app)
            .facts.filter((fact) => fact.check === 'toggle state shown only visually')
            .map((fact) => `${fact.file}:${fact.line}`);
        assert.deepEqual(
            toggles.sort(),
            ['App.jsx:10', 'App.jsx:3', 'App.jsx:5', 'Like.vue:2'],
            'active tab, icon, template literal and Vue class'
        );
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});

test('title and toggle checks: cases of the second review', () => {
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'audit-a11y-toggle-'));
    const write = (files: Record<string, string>) => {
        fs.rmSync(directory, {recursive: true, force: true});
        for (const [filePath, content] of Object.entries(files)) {
            fs.mkdirSync(path.join(directory, path.dirname(filePath)), {recursive: true});
            fs.writeFileSync(path.join(directory, filePath), content);
        }
        return Object.entries(files).map(([filePath, content]) => ({
            path: filePath,
            bytes: Buffer.byteLength(content),
            isBinary: false,
            lineCount: content.split('\n').length,
            isGenerated: false,
            isGitTracked: true
        }));
    };
    try {
        const spa = write({
            'index.html':
                '<html lang="en"><head><title>Agenda</title><script>document.documentElement.dataset.theme = "dark";</script></head><body><div id="root"></div></body></html>',
            'App.jsx': 'export default () => <main />;'
        });
        assert.ok(
            scanAccessibility(directory, spa).facts.some(
                (fact) => fact.check === 'same title on several pages'
            ),
            'the <title> of the page itself does not count as a title set by a script'
        );

        const app = write({
            'App.jsx': [
                'export default function App() {',
                '  return <nav>',
                '    <button className={active ? styles.active : styles.tab} onClick={pick}>Tab</button>',
                '    <i className={liked ? "bi bi-heart-fill" : "bi bi-heart"} onClick={toggle} />',
                '    <button className={isPrimary ? "btn btn-primary" : "btn btn-outline-primary"} onClick={go}>Go</button>',
                '    <button className={size === "on" ? "btn-sm" : "btn-lg"} onClick={go}>Go</button>',
                '    <button className={liked ? "on" : "off"} onClick={() => { toggle(id); }} aria-pressed={liked}><i/></button>',
                '    <button className={liked ? "on" : "off"} onClick={() => { toggle(id); }}><i/></button>',
                '    <button className={clsx("tab", {active: isActive})} onClick={pick}>Tab</button>',
                '    <button className={clsx("tab", active ? "active" : "")} onClick={pick}>Tab</button>',
                '    <button className={"tab " + (active ? "active" : "")} onClick={pick}>Tab</button>',
                '  </nav>;',
                '}'
            ].join('\n'),
            'Like.vue': [
                '<template>',
                '<button :class="liked ? \'on\' : \'off\'" @click.prevent="toggle">Like</button>',
                '<button :class="{ active: isActive }" @click.stop="pick">Tab</button>',
                "<button :class=\"[liked ? 'on' : 'off', 'btn']\" @click=\"toggle\"><i/></button>",
                '</template>'
            ].join('\n'),
            'Tab.svelte': '<button class:active={selected} on:click|preventDefault={pick}>Tab</button>'
        });
        const toggles = scanAccessibility(directory, app)
            .facts.filter((fact) => fact.check === 'toggle state shown only visually')
            .map((fact) => `${fact.file}:${fact.line}`);
        assert.deepEqual(toggles.sort(), [
            'App.jsx:10',
            'App.jsx:11',
            'App.jsx:3',
            'App.jsx:4',
            'App.jsx:8',
            'App.jsx:9',
            'Like.vue:2',
            'Like.vue:3',
            'Like.vue:4',
            'Tab.svelte:1'
        ]);
    } finally {
        fs.rmSync(directory, {recursive: true, force: true});
    }
});
