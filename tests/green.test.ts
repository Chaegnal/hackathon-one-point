/**
 * Offline tests of the Green IT facts: no model call, a small fixture
 * repository written in a temporary directory.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {after, before, test} from 'node:test';
import {
    findCostlyPatterns,
    findDependencyUsage,
    findExpressDelivery,
    findHeavyAssets,
    findThirdPartyResources,
    formatGreenFacts
} from '../src/green.ts';
import {buildInventory} from '../src/inventory.ts';
import type {Inventory} from '../src/types.ts';

let root: string;
let inventory: Inventory;

const FILES: Record<string, string> = {
    'package.json': JSON.stringify({
        name: 'fixture',
        dependencies: {express: '4.0.0', moment: '2.0.0', ejs: '3.0.0', dotenv: '16.0.0'}
    }),
    'server.js': [
        'require("dotenv").config();',
        'const express = require("express");',
        'const moment = require("moment");',
        'const app = express();',
        'app.use(express.static(__dirname));',
        'app.get("/", async function (req, res) {',
        '  const rows = await db.all("SELECT * FROM trips ORDER BY date");',
        '  const one = await db.get("SELECT name FROM users WHERE id = ?", [1]);',
        '  for (const row of rows) {',
        '    row.position = await geocode(row.city);',
        '    row.label = moment(row.date).format("LL");',
        '  }',
        '  res.render("index", {rows});',
        '});'
    ].join('\n'),
    'views/partials/header.ejs': [
        '<link rel="stylesheet" href="https://cdn.example.com/icons/all.css">',
        '<a href="https://example.org">An external link loads nothing</a>',
        '<img src="/img/logo.svg" alt="Home" width="150" height="36">'
    ].join('\n'),
    'views/index.ejs': [
        '<img src="/img/hero.png" alt="">',
        '<% rows.forEach(function (r) { %><img src="/img/<%= r.avatar %>" width="48" height="48" alt=""><% }) %>'
    ].join('\n'),
    'public/map.js': [
        'var map = L.map("map").setView([48, -1], 15);',
        'setInterval(function () {',
        '  fetch("/api/places");',
        '}, 2000);'
    ].join('\n')
};

before(() => {
    root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'green-test-')));
    for (const [file, content] of Object.entries(FILES)) {
        fs.mkdirSync(path.dirname(path.join(root, file)), {recursive: true});
        fs.writeFileSync(path.join(root, file), content);
    }
    fs.mkdirSync(path.join(root, 'img'));
    fs.writeFileSync(path.join(root, 'img', 'hero.png'), Buffer.alloc(300 * 1024));
    fs.writeFileSync(path.join(root, 'img', 'logo.svg'), '<svg/>');
    // A build copy of the hero image, and a bundled font that has no source file.
    fs.mkdirSync(path.join(root, 'dist', 'img'), {recursive: true});
    fs.writeFileSync(path.join(root, 'dist', 'img', 'hero.png'), Buffer.alloc(300 * 1024));
    fs.writeFileSync(path.join(root, 'dist', 'icons.woff2'), Buffer.alloc(150 * 1024));
    inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
});

after(() => {
    fs.rmSync(root, {recursive: true, force: true});
});

test('heavy assets: above the threshold, without the build copy of a source asset', () => {
    assert.deepEqual(
        findHeavyAssets(inventory).map((file) => file.path),
        ['img/hero.png', 'dist/icons.woff2']
    );
});

test('dependency usage counts the uses of the imported name', () => {
    const usage = Object.fromEntries(findDependencyUsage(inventory).map((entry) => [entry.name, entry]));
    assert.deepEqual(usage.moment?.imports, [{file: 'server.js', line: 3, uses: 1}]);
    assert.equal(usage.dotenv?.imports[0]?.uses, null, 'require("x").config() is not bound to a name');
    assert.equal(usage.ejs?.imports.length, 0, 'ejs is only used as a view engine');
});

test('third-party resources of a shared template are flagged, plain links are not', () => {
    const facts = findThirdPartyResources(inventory);
    assert.equal(facts.length, 1);
    assert.match(facts[0]?.text ?? '', /cdn\.example\.com.*shared template/);
});

test('costly patterns: polling, call in a loop, unbounded SELECT, images', () => {
    const facts = findCostlyPatterns(inventory);
    const byKind = (kind: string) => facts.filter((fact) => fact.kind === kind);

    assert.match(byKind('polling')[0]?.text ?? '', /every 2000 ms, no clearInterval/);
    assert.deepEqual(
        byKind('call-in-loop').map((fact) => `${fact.file}:${fact.line}`),
        ['server.js:9'],
        'L.map("map") is not a loop'
    );
    assert.deepEqual(
        byKind('sql-no-limit').map((fact) => fact.line),
        [7],
        'a lookup by id is not reported'
    );
    const images = byKind('img-eager').map((fact) => `${fact.file}:${fact.line}`);
    assert.deepEqual(images, ['views/index.ejs:1', 'views/index.ejs:2'], 'the sized logo is not reported');
});

test('Express delivery: missing compression and HTTP cache are noted', () => {
    const notes = findExpressDelivery(inventory).join('\n');
    assert.match(notes, /no compression middleware/);
    assert.match(notes, /server\.js:5: no maxAge/);
});

test('the facts section is presented as leads, not findings', () => {
    assert.match(formatGreenFacts(inventory).join('\n'), /leads to check in the code, not findings/);
    assert.match(
        formatGreenFacts(inventory).join('\n'),
        /dotenv: imported at server\.js:1 \(uses not counted\)/
    );
});
