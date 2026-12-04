/**
 * Offline tests of the security facts: no model call, a small fixture
 * repository written in a temporary directory.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {after, before, test} from 'node:test';
import {buildInventory} from '../src/inventory.ts';
import {
    describeRouteRisks,
    findDangerousCalls,
    findRiskyPatterns,
    findRoutes,
    findServerSettings,
    findTaintedNames,
    findUserProperties,
    formatSecurityFacts,
    isAuthMiddleware,
    splitArguments
} from '../src/security.ts';
import type {Inventory} from '../src/types.ts';

let root: string;
let inventory: Inventory;

const FILES: Record<string, string> = {
    'package.json': JSON.stringify({name: 'fixture', dependencies: {express: '4.0.0'}}),
    'server.js': [
        'const express = require("express");',
        'const session = require("express-session");',
        'const cors = require("cors");',
        'const comptes = require("./routes/comptes");',
        'const admin = require("./routes/admin.js");',
        'const app = express();',
        'app.use(cors({ origin: "*", credentials: true }));',
        'app.use(express.static(__dirname));',
        'app.use(session({',
        '  secret: process.env.SECRET || "dev-secret",',
        '  cookie: { httpOnly: false }',
        '}));',
        'app.use("/comptes", comptes);',
        'app.use("/admin", verifierJeton, admin);',
        'app.get("/sante", function (req, res) { res.json({ ok: true }); });',
        'app.use(function (err, req, res, next) {',
        '  res.status(500).json({ erreur: err.message });',
        '});'
    ].join('\n'),
    'routes/comptes.js': [
        'const express = require("express");',
        'const { exec } = require("child_process");',
        'const router = express.Router();',
        'router.post("/connexion", function (req, res) {',
        '  const { email } = req.body;',
        '  const sql = "SELECT * FROM comptes WHERE email = \'" + email + "\'";',
        '  db.get(sql, function () {});',
        '});',
        'router.use(authentifier);',
        'router.get("/:id", function (req, res) {',
        '  db.get("SELECT * FROM comptes WHERE id = ?", [req.params.id], function () {});',
        '});',
        'router.put("/:id", function (req, res) {',
        '  const compte = Object.assign({}, req.body);',
        '  if (compte.id !== req.utilisateur.id) return res.sendStatus(403);',
        '});',
        'router.get("/export", function (req, res) {',
        '  const nom = req.query.nom;',
        '  const fichier = nom + ".zip";',
        '  exec("zip " + fichier);',
        '  res.redirect("/comptes/" + nom);',
        '  // eval(nom) in a comment is not a lead',
        '});',
        'module.exports = router;'
    ].join('\n'),
    'routes/admin.js': [
        'const express = require("express");',
        'const router = express.Router();',
        'router.delete("/utilisateurs/:id", exigerRole("admin"), function (req, res) {});',
        'module.exports = router;'
    ].join('\n'),
    'middleware/auth.js': [
        'const jwt = require("jsonwebtoken");',
        'module.exports = function authentifier(req, res, next) {',
        '  req.utilisateur = jwt.decode(req.headers.authorization);',
        '  const jeton = jwt.sign({ id: 1 }, "secret");',
        '  const code = Math.random().toString(36);',
        '  crypto.createHash("md5").update(code);',
        '  next();',
        '};'
    ].join('\n'),
    'public/app.js': [
        'const params = new URLSearchParams(location.search);',
        'const prenom = params.get("prenom");',
        'document.getElementById("accueil").innerHTML =',
        '  "Bonjour " + prenom;',
        'document.getElementById("vide").innerHTML = "<p>Fixe</p>";',
        'window.location.href = "connexion.html?retour=" + encodeURIComponent(location.hash);',
        'localStorage.setItem("token", jeton);'
    ].join('\n'),
    'views/page.ejs': ['<%- include("entete") %>', '<p><%- commentaire.texte %></p>'].join('\n')
};

before(() => {
    root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'audit-security-')));
    for (const [file, content] of Object.entries(FILES)) {
        fs.mkdirSync(path.join(root, path.dirname(file)), {recursive: true});
        fs.writeFileSync(path.join(root, file), content);
    }
    inventory = buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
});

after(() => {
    fs.rmSync(root, {recursive: true, force: true});
});

const findRoute = (method: string, routePath: string) => {
    const route = findRoutes(inventory).find(
        (candidate) => candidate.method === method && candidate.path === routePath
    );
    assert.ok(route, `${method} ${routePath} is found`);

    return route;
};

test('arguments are split at the top level, nested calls and quotes kept whole', () => {
    assert.deepEqual(splitArguments('express.static(path.join(a, "b,c"), { maxAge: 1 }), auth);'), [
        'express.static(path.join(a, "b,c"), { maxAge: 1 })',
        'auth'
    ]);
    assert.deepEqual(splitArguments('auth, function (req, res) {'), ['auth', 'function (req, res) {']);
});

test('routes get their mounted path and the middleware declared before them', () => {
    assert.deepEqual(findRoute('POST', '/comptes/connexion').middleware.slice(-1), ['session(…)']);
    assert.ok(findRoute('GET', '/comptes/:id').middleware.includes('authentifier'));
    const adminRoute = findRoute('DELETE', '/admin/utilisateurs/:id');
    assert.ok(adminRoute.middleware.includes('verifierJeton'));
    assert.ok(adminRoute.middleware.includes('exigerRole("admin")'));
    assert.ok(findRoute('GET', '/sante'));
});

test('the user property is learned from the authentication middleware', () => {
    assert.ok(findUserProperties(inventory).includes('req.utilisateur'));
    assert.equal(findRoute('PUT', '/comptes/:id').readsCurrentUser, true);
});

test('route warnings: IDOR behind authentication, rate limit on login, public GET left alone', () => {
    assert.deepEqual(describeRouteRisks(findRoute('GET', '/comptes/:id')), [
        'takes an id but never reads the logged-in user: possible IDOR'
    ]);
    assert.deepEqual(describeRouteRisks(findRoute('PUT', '/comptes/:id')), []);
    assert.deepEqual(describeRouteRisks(findRoute('POST', '/comptes/connexion')), [
        'no rate limit on this route'
    ]);
    assert.deepEqual(describeRouteRisks(findRoute('GET', '/sante')), []);
});

test('taint follows input through destructuring and reassignment', () => {
    const tainted = findTaintedNames(FILES['routes/comptes.js']!.split('\n'));
    assert.equal(tainted.get('email')?.origin, 'req.body');
    assert.equal(tainted.get('fichier')?.origin, 'req.query');
    assert.equal(tainted.has('router'), false);
});

test('dangerous calls are found with the input that reaches them', () => {
    const facts = findDangerousCalls(inventory);
    const byKind = (kind: string) => facts.filter((fact) => fact.kind === kind);
    assert.match(byKind('sql')[0]?.text ?? '', /uses `email` \(from req\.body, line 5\)/);
    assert.equal(byKind('sql').length, 1, 'a query with placeholders is not listed');
    assert.match(byKind('command')[0]?.text ?? '', /uses `fichier` \(from req\.query/);
    assert.equal(byKind('eval').length, 0, 'a commented-out call is not listed');
    // The value of a multi-line assignment is on the next line.
    const domSinks = byKind('dom-html');
    assert.equal(domSinks.length, 1, 'a literal written with innerHTML is not listed');
    assert.match(domSinks[0]?.text ?? '', /uses `prenom` \(from URLSearchParams/);
    assert.equal(byKind('redirect').length, 0, 'redirects to a fixed local path are not open redirects');
    assert.deepEqual(
        byKind('raw-template').map((fact) => fact.line),
        [2],
        'an include is not raw output'
    );
    assert.equal(byKind('error-leak')[0]?.line, 17);
});

test('risky patterns: weak hashing and randomness, JWT, mass assignment, browser storage', () => {
    const kinds = findRiskyPatterns(inventory).map((fact) => `${fact.kind}@${fact.file}:${fact.line}`);
    assert.deepEqual(kinds.sort(), [
        'browser-storage@public/app.js:7',
        'jwt@middleware/auth.js:3',
        'jwt@middleware/auth.js:4',
        'jwt@middleware/auth.js:4',
        'mass-assignment@routes/comptes.js:14',
        'weak-crypto@middleware/auth.js:5',
        'weak-crypto@middleware/auth.js:6'
    ]);
});

test('server settings flag open CORS, the session, the static root and missing protections', () => {
    const settings = findServerSettings(inventory).join('\n');
    assert.match(settings, /CORS at server\.js:7 .* open to every origin, with credentials/);
    assert.match(
        settings,
        /hardcoded fallback secret, cookie without secure: true, httpOnly: false, no sameSite/
    );
    assert.match(settings, /Static files at server\.js:8 .* serves the project root/);
    assert.match(settings, /Rate limiting: none found/);
    assert.match(settings, /CSRF: cookie-based authentication/);
    assert.match(settings, /Security headers: no helmet/);
});

test('the formatted section hides plumbing middleware', () => {
    const text = formatSecurityFacts(inventory).join('\n');
    assert.match(text, /^## Security facts/m);
    assert.match(text, /- GET \/comptes\/:id — routes\/comptes\.js:10 — middleware: authentifier —/);
    assert.doesNotMatch(text, /middleware: [^—]*cors/);
});

// Regressions from the review of this module: each case is a small repository of its own.
function inventoryOf(files: Record<string, string>): {inventory: Inventory; cleanup: () => void} {
    const directory = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'audit-security-case-')));
    for (const [file, content] of Object.entries(files)) {
        fs.mkdirSync(path.join(directory, path.dirname(file)), {recursive: true});
        fs.writeFileSync(path.join(directory, file), content);
    }

    return {
        inventory: buildInventory(directory, {isNpmAuditEnabled: false, isSemgrepEnabled: false}),
        cleanup: () => fs.rmSync(directory, {recursive: true, force: true})
    };
}

const routeOf = (routes: ReturnType<typeof findRoutes>, method: string, routePath: string) => {
    const route = routes.find((candidate) => candidate.method === method && candidate.path === routePath);
    assert.ok(
        route,
        `${method} ${routePath} is found in ${routes.map((r) => `${r.method} ${r.path}`).join(', ')}`
    );

    return route;
};

test('setup middleware and the arguments of a call do not count as authentication', () => {
    assert.equal(isAuthMiddleware('passport.initialize()'), false);
    assert.equal(isAuthMiddleware('express.json({ verify: keepRaw })'), false);
    assert.equal(isAuthMiddleware('passport.authenticate("jwt")'), true);
    assert.equal(isAuthMiddleware('exigerRole("admin")'), true);
    // A rate limiter named after the login route does not authenticate.
    assert.equal(isAuthMiddleware('loginLimiter'), false);
    assert.equal(isAuthMiddleware('authRateLimit'), false);
    assert.equal(isAuthMiddleware('requireLogin'), true);
});

test('a local middleware applied with app.use protects the routers mounted after it', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'server.js': [
            'const express = require("express");',
            'const auth = require("./middleware/auth");',
            'const authRoutes = require("./routes/auth");',
            'const orders = require("./routes/orders");',
            'const app = express();',
            'app.use(authRoutes);',
            'app.use(auth);',
            'app.use("/orders", orders);',
            'app.delete("/api/users/:id", function (req, res) {});'
        ].join('\n'),
        'middleware/auth.js': 'module.exports = function (req, res, next) { next(); };',
        'routes/auth.js': [
            'const express = require("express");',
            'const router = express.Router();',
            'router.post("/login", function (req, res) {});',
            'module.exports = router;'
        ].join('\n'),
        'routes/orders.js': [
            'const express = require("express");',
            'const router = express.Router();',
            'router.delete("/:id", (req, res) => db.del(req.params.id));',
            'module.exports = router;'
        ].join('\n')
    });
    try {
        const routes = findRoutes(repo);
        assert.deepEqual(routeOf(routes, 'DELETE', '/orders/:id').middleware, ['auth']);
        // The auth router mounted before is not middleware; `auth` itself, declared before, is.
        assert.deepEqual(routeOf(routes, 'DELETE', '/api/users/:id').middleware, ['auth']);
        assert.deepEqual(routeOf(routes, 'POST', '/login').middleware, []);
    } finally {
        cleanup();
    }
});

test('multi-line routes, path-scoped middleware and TypeScript imports are resolved', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'src/server.ts': [
            'import express from "express";',
            'import api from "./routes/api.js";',
            'const app = express();',
            'app.use("/api", api);'
        ].join('\n'),
        'src/routes/api.ts': [
            'import express from "express";',
            'const router = express.Router();',
            'router.use("/admin", requireAdmin);',
            'router.delete("/admin/users/:id", handler);',
            'router.get("/administration", handler);',
            'router.post("/:id", requireAuth,',
            '  async (req, res) => { res.json(req.params.id); });',
            'export default router;'
        ].join('\n')
    });
    try {
        const routes = findRoutes(repo);
        assert.deepEqual(routeOf(routes, 'DELETE', '/api/admin/users/:id').middleware, ['requireAdmin']);
        assert.deepEqual(routeOf(routes, 'GET', '/api/administration').middleware, []);
        assert.deepEqual(routeOf(routes, 'POST', '/api/:id').middleware, ['requireAuth']);
    } finally {
        cleanup();
    }
});

test('a password change or an admin reset is not public by design', () => {
    const route = (method: string, routePath: string) => ({
        method,
        path: routePath,
        file: 'f.js',
        line: 1,
        middleware: [],
        readsCurrentUser: false
    });
    assert.ok(
        describeRouteRisks(route('PUT', '/users/password')).includes('no authentication middleware or check')
    );
    assert.ok(
        describeRouteRisks(route('POST', '/admin/reset-database')).includes(
            'no authentication middleware or check'
        )
    );
    assert.deepEqual(describeRouteRisks(route('POST', '/forgot-password')), ['no rate limit on this route']);
});

test('built-in request fields are never learned as the logged-in user', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'routes/auth.js': ['req.body = sanitize(req.body);', 'req.compte = jwt.verify(jeton, secret);'].join(
            '\n'
        )
    });
    try {
        const properties = findUserProperties(repo);
        assert.ok(properties.includes('req.compte'));
        assert.ok(!properties.includes('req.body'));
    } finally {
        cleanup();
    }
});

test('input on a later line is not blamed on a statement without semicolons', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'nosemi.js': [
            'const fs = require("fs")',
            'const data = fs.readFileSync("config.json")',
            'const name = req.query.name',
            'exec("zip " + name, function (err) {',
            '  console.log(req.query.other)',
            '})'
        ].join('\n'),
        'hash.js': [
            ...Array.from({length: 15}, () => '// filler'),
            'const bcrypt = require("bcrypt")',
            'const h = bcrypt.hash(pw, 4)'
        ].join('\n')
    });
    try {
        assert.deepEqual(
            findDangerousCalls(repo).filter((fact) => fact.kind === 'file-path'),
            []
        );
        assert.ok(findRiskyPatterns(repo).some((fact) => fact.kind === 'weak-crypto' && fact.line === 17));
    } finally {
        cleanup();
    }
});

test('a body size limit is not a rate limit', () => {
    const route = (middleware: string[]) => ({
        method: 'POST',
        path: '/api/auth/login',
        file: 'f.js',
        line: 1,
        middleware,
        readsCurrentUser: false
    });
    assert.ok(
        describeRouteRisks(route(['bodyParser.json({ limit: "50mb" })'])).includes(
            'no rate limit on this route'
        )
    );
    assert.ok(
        describeRouteRisks(route(['express.urlencoded({ limit: "1mb" })'])).includes(
            'no rate limit on this route'
        )
    );
    assert.deepEqual(describeRouteRisks(route(['loginLimiter'])), []);
    assert.deepEqual(describeRouteRisks(route(['rateLimit({ max: 5 })'])), []);
});

test('a password change behind a login rate limiter still lacks authentication', () => {
    const risks = describeRouteRisks({
        method: 'POST',
        path: '/password/change',
        file: 'f.js',
        line: 1,
        middleware: ['loginLimiter'],
        readsCurrentUser: false
    });
    assert.ok(risks.includes('no authentication middleware or check'));
});

test('a command run straight on require("child_process") is found', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'run.js': [
            'const name = req.query.name;',
            'require("child_process").exec("zip " + name);',
            'require("node:child_process").execSync(`ls ${name}`);',
            'db.exec("CREATE TABLE t (id INTEGER)");',
            '/(\\d+)/.exec(name);'
        ].join('\n')
    });
    try {
        const commands = findDangerousCalls(repo).filter((fact) => fact.kind === 'command');
        assert.deepEqual(
            commands.map((fact) => [fact.line, fact.hasInput]),
            [
                [2, true],
                [3, true]
            ]
        );
    } finally {
        cleanup();
    }
});

test('a handler defined elsewhere is not said to ignore the logged-in user', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'server.js': [
            'const express = require("express");',
            'const ctrl = require("./controllers/orders");',
            'const app = express();',
            'app.get("/orders/:id", requireAuth, ctrl.getOrder);',
            'app.delete("/orders/:id", ctrl.deleteOrder);',
            'app.put("/orders/:id", requireAuth, function (req, res) { res.json(req.params.id); });'
        ].join('\n'),
        'controllers/orders.js': 'exports.getOrder = (req, res) => res.json(req.user);',
        // A call longer than the lines read for it: its handler, written in place, is still read.
        'routes/long.js': [
            'const express = require("express");',
            'const router = express.Router();',
            'router.patch("/:id",',
            '  requireAuth,',
            '  validate("id"),',
            '  validate("body"),',
            '  upload.single("file"),',
            '  audit("patch"),',
            '  function (req, res) { res.json(req.user); });'
        ].join('\n')
    });
    try {
        const routes = findRoutes(repo);
        const get = routeOf(routes, 'GET', '/orders/:id');
        assert.deepEqual(get.middleware, ['requireAuth']);
        assert.equal(get.handlerReference, 'ctrl.getOrder');
        assert.deepEqual(describeRouteRisks(get), [
            'takes an id, handler `ctrl.getOrder` defined elsewhere: not checked whether it reads the logged-in user (possible IDOR)'
        ]);
        assert.deepEqual(describeRouteRisks(routeOf(routes, 'DELETE', '/orders/:id')), [
            'no authentication middleware (handler `ctrl.deleteOrder` defined elsewhere: check it refuses anonymous calls)'
        ]);
        const long = routeOf(routes, 'PATCH', '/:id (mount not found)');
        assert.equal(long.handlerReference, undefined);
        assert.equal(long.readsCurrentUser, true);
        // Written in place, the handler is read: the plain IDOR warning stays.
        assert.deepEqual(describeRouteRisks(routeOf(routes, 'PUT', '/orders/:id')), [
            'takes an id but never reads the logged-in user: possible IDOR'
        ]);
    } finally {
        cleanup();
    }
});

test('routers required in place, destructured or imported by name are mounted', () => {
    const router = (route: string) =>
        [
            'const express = require("express");',
            'const router = express.Router();',
            `router.delete("${route}", function (req, res) {});`,
            'module.exports = { router };'
        ].join('\n');
    const {inventory: repo, cleanup} = inventoryOf({
        'server.js': [
            'const express = require("express");',
            'const {router: orders} = require("./routes/orders");',
            'const app = express();',
            'app.use("/users", requireAuth, require("./routes/users-with-a-long-file-name"));',
            'app.use("/orders", requireAuth, orders);'
        ].join('\n'),
        'src/server.ts': [
            'import express from "express";',
            'import {usersRouter, adminRouter as admin} from "./routes/users.ts";',
            'const app = express();',
            'app.use("/v2/users", requireAuth, usersRouter);',
            'app.use("/admin", requireAdmin, admin);'
        ].join('\n'),
        'routes/users-with-a-long-file-name.js': router('/:id'),
        'routes/orders.js': router('/:id'),
        'src/routes/users.ts': router('/:id')
    });
    try {
        const routes = findRoutes(repo);
        assert.deepEqual(routeOf(routes, 'DELETE', '/users/:id').middleware, ['requireAuth']);
        assert.deepEqual(routeOf(routes, 'DELETE', '/orders/:id').middleware, ['requireAuth']);
        assert.deepEqual(routeOf(routes, 'DELETE', '/v2/users/:id').middleware, ['requireAuth']);
        assert.deepEqual(routeOf(routes, 'DELETE', '/admin/:id').middleware, ['requireAdmin']);
        assert.ok(!routes.some((route) => route.path.includes('mount not found')));
    } finally {
        cleanup();
    }
});

test('a handler written in place inside a wrapper is read, not said to be defined elsewhere', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'server.js': [
            'const express = require("express");',
            'const ctrl = require("./controllers/orders");',
            'const app = express();',
            'app.get("/orders/:id", requireAuth, asyncHandler(async (req, res) => { res.json(req.user.id); }));',
            'app.get("/bills/:id", requireAuth, catchAsync(async function (req, res) {',
            '  res.json(req.params.id);',
            '}));',
            'app.get("/items/:id", requireAuth, asyncHandler(ctrl.getItem));'
        ].join('\n'),
        'controllers/orders.js': 'exports.getItem = (req, res) => res.json(req.user);'
    });
    try {
        const routes = findRoutes(repo);
        const orders = routeOf(routes, 'GET', '/orders/:id');
        assert.deepEqual(orders.middleware, ['requireAuth']);
        assert.equal(orders.handlerReference, undefined);
        assert.deepEqual(describeRouteRisks(orders), []);
        assert.deepEqual(describeRouteRisks(routeOf(routes, 'GET', '/bills/:id')), [
            'takes an id but never reads the logged-in user: possible IDOR'
        ]);
        // A wrapper around a reference still points elsewhere.
        assert.equal(routeOf(routes, 'GET', '/items/:id').handlerReference, 'asyncHandler(ctrl.getItem)');
    } finally {
        cleanup();
    }
});

test('a file that exports several routers gives each mount the routes of its own router', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'server.js': [
            'const express = require("express");',
            'const {publicRouter, adminRouter: admin} = require("./routes");',
            'const {router: renamed} = require("./renamed");',
            'const app = express();',
            'app.use("/public", publicRouter);',
            'app.use("/admin", requireAdmin, admin);',
            'app.use("/renamed", renamed);'
        ].join('\n'),
        'routes.js': [
            'const express = require("express");',
            'const publicRouter = express.Router();',
            'const adminRouter = express.Router();',
            'const unusedRouter = express.Router();',
            'publicRouter.get("/news", function (req, res) {});',
            'adminRouter.delete("/users/:id", function (req, res) {});',
            'unusedRouter.get("/debug", function (req, res) {});',
            'module.exports = {publicRouter, adminRouter};'
        ].join('\n'),
        // Renamed on export: the name says nothing, the mount takes every route of the file.
        'renamed.js': [
            'const express = require("express");',
            'const api = express.Router();',
            'api.get("/ping", function (req, res) {});',
            'module.exports = {router: api};'
        ].join('\n')
    });
    try {
        const routes = findRoutes(repo);
        assert.deepEqual(routes.map((route) => `${route.method} ${route.path}`).sort(), [
            'DELETE /admin/users/:id',
            'GET /debug (mount not found)',
            'GET /public/news',
            'GET /renamed/ping'
        ]);
        assert.deepEqual(routeOf(routes, 'DELETE', '/admin/users/:id').middleware, ['requireAdmin']);
    } finally {
        cleanup();
    }
});

const usersRouter = [
    'const express = require("express");',
    'const router = express.Router();',
    'router.get("/:id", function (req, res) {});',
    'module.exports = router;'
].join('\n');

test('a middleware applied on a path protects the routers mounted under it afterwards', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'server.js': [
            'const express = require("express");',
            'const users = require("./routes/users");',
            'const app = express();',
            'app.use("/admin", requireAdmin);',
            'app.use("/api", requireAuth);',
            'app.use("/api/users", users);'
        ].join('\n'),
        'routes/users.js': usersRouter
    });
    try {
        const route = routeOf(findRoutes(repo), 'GET', '/api/users/:id');
        assert.deepEqual(route.middleware, ['requireAuth']);
        assert.ok(!describeRouteRisks(route).some((risk) => risk.startsWith('no authentication')));
    } finally {
        cleanup();
    }
});

test('nested routers get the full path and the middleware of every level', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'server.js': [
            'const express = require("express");',
            'const api = require("./routes/api");',
            'const app = express();',
            'app.use(helmet());',
            'app.use("/api", requireAuth, api);'
        ].join('\n'),
        'routes/api.js': [
            'const express = require("express");',
            'const users = require("./users");',
            'const api = express.Router();',
            'api.use(auditLog);',
            'api.use("/users", users);',
            'module.exports = api;'
        ].join('\n'),
        'routes/users.js': usersRouter,
        // Mounted by a router that is mounted nowhere: the prefix is incomplete.
        'orphan/parent.js': [
            'const express = require("express");',
            'const child = require("./child");',
            'const router = express.Router();',
            'router.use("/child", child);'
        ].join('\n'),
        'orphan/child.js': usersRouter.replace('"/:id"', '"/leaf"')
    });
    try {
        const routes = findRoutes(repo);
        assert.deepEqual(routeOf(routes, 'GET', '/api/users/:id').middleware, [
            'helmet()',
            'requireAuth',
            'auditLog'
        ]);
        assert.ok(!routes.some((route) => route.path === '/users/:id'));
        assert.ok(routeOf(routes, 'GET', '/child/leaf (mount not found)'));
    } finally {
        cleanup();
    }
});

test('routers that mount each other do not loop', () => {
    const {inventory: repo, cleanup} = inventoryOf({
        'a.js': [
            'const express = require("express");',
            'const b = require("./b");',
            'const router = express.Router();',
            'router.use("/b", b);',
            'router.get("/x", function (req, res) {});'
        ].join('\n'),
        'b.js': [
            'const express = require("express");',
            'const a = require("./a");',
            'const router = express.Router();',
            'router.use("/a", a);',
            'router.get("/y", function (req, res) {});'
        ].join('\n')
    });
    try {
        const paths = findRoutes(repo).map((route) => route.path);
        assert.ok(paths.includes('/b/y (mount not found)'));
        assert.ok(paths.includes('/a/x (mount not found)'));
    } finally {
        cleanup();
    }
});
