/**
 * Offline tests of the detections added after the audit of a vulnerable API:
 * hardcoded secrets, JWT misuse, multi-line SQL, ownership checks.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {test} from 'node:test';
import {buildInventory} from '../src/inventory.ts';
import {
    describeRouteRisks,
    findDangerousCalls,
    findRiskyPatterns,
    findRoutes,
    findSecretLeads,
    formatSecurityFacts,
    isGitIgnored
} from '../src/security.ts';

function withRepo(files: Record<string, string>, check: (root: string) => void): void {
    const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'audit-detection-')));
    try {
        for (const [file, content] of Object.entries(files)) {
            fs.mkdirSync(path.join(root, path.dirname(file)), {recursive: true});
            fs.writeFileSync(path.join(root, file), content);
        }
        check(root);
    } finally {
        fs.rmSync(root, {recursive: true, force: true});
    }
}

const inventoryOf = (root: string) =>
    buildInventory(root, {isNpmAuditEnabled: false, isSemgrepEnabled: false});
const at = (facts: Array<{kind: string; file: string; line: number}>) =>
    facts.map((fact) => `${fact.kind}@${fact.file}:${fact.line}`).sort();

test('.gitignore lines: names, globs, directories and re-inclusion', () => {
    assert.equal(isGitIgnored('.env', ['node_modules/', 'data/']), false);
    assert.equal(isGitIgnored('.env', ['.env']), true);
    assert.equal(isGitIgnored('api/.env', ['.env']), true);
    assert.equal(isGitIgnored('.env.production', ['.env*']), true);
    assert.equal(isGitIgnored('data/app.db', ['data/']), true);
    assert.equal(isGitIgnored('.env', ['.env*', '!.env']), false);
    assert.equal(isGitIgnored('src/a.js', ['# .env', '']), false);
    assert.equal(isGitIgnored('.env', ['**/.env']), true);
    assert.equal(isGitIgnored('api/x/.env', ['**/.env']), true);
    assert.equal(isGitIgnored('api/x/.env', ['api/**/.env']), true);
    assert.equal(isGitIgnored('api/.env', ['/.env']), false);
    assert.equal(isGitIgnored('.env', ['/.env']), true);
});

test('secrets: .env not ignored, fallbacks and literals on credential names, values masked', () => {
    withRepo(
        {
            '.gitignore': 'node_modules/\ndata/\n',
            '.env': 'PORT=3000\nJWT_SECRET=vB9kQ2mX7pL4nR8s\nSMTP_PASSWORD=Mairie2024!x\nNODE_ENV=production',
            '.env.example': 'JWT_SECRET=changeme-in-production',
            'src/mail.js': [
                'const t = nodemailer.createTransport({',
                '  auth: {',
                '    user: process.env.SMTP_USER || "noreply@mairie.example",',
                '    pass: process.env.SMTP_PASSWORD || "Mairie2024!x"',
                '  }',
                '});',
                'const apiKey = process.env.KEY || "";',
                'const SESSION_COOKIE = "sid";',
                'const label = "password";',
                'const fixed = { token: "<your-token-here>" };'
            ].join('\n'),
            'src/config.js': 'module.exports = { dbPassword: "s3cr3t-Pass99", timeout: "30 seconds" };',
            'src/key.js':
                'const signer = "vB9kQ2mX7pL4nR8sT1uWz3Yc";\nconst etag = "sha256-abcDEF123456789xyzXYZ";'
        },
        (root) => {
            const facts = findSecretLeads(inventoryOf(root));
            assert.deepEqual(at(facts), [
                'hardcoded-secret@.env:2',
                'hardcoded-secret@.env:3',
                'hardcoded-secret@src/config.js:1',
                'hardcoded-secret@src/key.js:1',
                'hardcoded-secret@src/mail.js:4'
            ]);
            const text = facts.map((fact) => fact.text).join('\n');
            assert.match(text, /\.env is not excluded by \.gitignore/);
            assert.match(text, /fallback `SMTP_PASSWORD` \|\| literal/);
            assert.doesNotMatch(text, /vB9kQ2mX7pL4nR8s|Mairie2024!x|s3cr3t-Pass99/);
        }
    );
});

test('secrets: an ignored .env is a lower-risk note, not a leak', () => {
    withRepo({'.gitignore': '.env\n', '.env': 'JWT_SECRET=vB9kQ2mX7pL4nR8s'}, (root) => {
        const [fact] = findSecretLeads(inventoryOf(root));
        assert.match(fact?.text ?? '', /\.gitignore excludes: check it was never committed/);
    });
});

test('JWT: literal and fallback secrets, ignored expiration, decode as authentication', () => {
    withRepo(
        {
            'src/middleware/authentification.js': [
                'const jwt = require("jsonwebtoken");',
                'module.exports = function authentifier(req, res, next) {',
                '  req.utilisateur = jwt.decode(req.headers.authorization);',
                '  next();',
                '};'
            ].join('\n'),
            'src/routes/auth.js': [
                'const SECRET = process.env.JWT_SECRET || "dev-secret";',
                'const a = jwt.sign({ id: 1 }, process.env.JWT_SECRET || "dev-secret", { expiresIn: "1h" });',
                'const b = jwt.verify(jeton, "secret", {',
                '  algorithms: ["HS256"],',
                '  ignoreExpiration: true',
                '});',
                'const c = jwt.sign({ id: 1 }, SECRET, { expiresIn: "1h" });'
            ].join('\n')
        },
        (root) => {
            const jwt = findRiskyPatterns(inventoryOf(root)).filter((fact) => fact.kind === 'jwt');
            const byLine = (file: string, line: number) =>
                jwt.filter((fact) => fact.file === file && fact.line === line).map((fact) => fact.text);
            assert.match(byLine('src/middleware/authentification.js', 3).join(), /fills the logged-in user/);
            assert.match(byLine('src/routes/auth.js', 2).join(), /literal fallback/);
            assert.match(byLine('src/routes/auth.js', 3).join(), /literal secret/);
            assert.match(byLine('src/routes/auth.js', 5).join(), /ignoreExpiration/);
            assert.deepEqual(
                jwt
                    .filter((fact) => /ignoreExpiration: true, an expired/.test(fact.text))
                    .map((fact) => fact.line),
                [5]
            );
            assert.equal(byLine('src/routes/auth.js', 7).length, 0);
        }
    );
});

test('JWT: decode says when the repository never verifies a token', () => {
    withRepo({'src/a.js': 'const claims = jwt.decode(token);'}, (root) => {
        const [decode] = findRiskyPatterns(inventoryOf(root));
        assert.match(decode?.text ?? '', /no jwt\.verify anywhere in the repository/);
    });
});

test('JWT: decode is not blamed for a missing verify when the repository verifies', () => {
    withRepo(
        {
            'src/a.js': 'const claims = jwt.decode(token);',
            'src/b.js': 'jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });'
        },
        (root) => {
            const decode = findRiskyPatterns(inventoryOf(root)).find((fact) => fact.file === 'src/a.js');
            assert.doesNotMatch(decode?.text ?? '', /no jwt\.verify anywhere/);
        }
    );
});

test('SQL: queries concatenated over several lines, extended later, or ending in ORDER BY', () => {
    withRepo(
        {
            'src/routes.js': [
                'router.get("/a", function (req, res) {',
                '  const sql = "SELECT * FROM salles WHERE nom = \'" +',
                '    req.query.nom + "\'";',
                '  db.all(sql, function () {});',
                '});',
                'router.get("/b", function (req, res) {',
                '  let query = "SELECT * FROM salles WHERE capacite > ?";',
                '  query += " ORDER BY " + req.query.tri;',
                '  db.all(query, [10], function () {});',
                '});',
                'router.get("/c", function (req, res) {',
                '  db.all("SELECT * FROM salles WHERE nom = ?", [req.query.nom], function () {});',
                '  db.all("SELECT * FROM salles WHERE nom = ?\\n" +',
                '    "AND actif = 1", [req.query.nom], function () {});',
                '});'
            ].join('\n')
        },
        (root) => {
            const sql = findDangerousCalls(inventoryOf(root)).filter((fact) => fact.kind === 'sql');
            assert.deepEqual(at(sql), ['sql@src/routes.js:2', 'sql@src/routes.js:8']);
            assert.ok(sql.every((fact) => fact.hasInput));
            assert.match(sql[1]?.text ?? '', /extended by concatenation/);
        }
    );
});

test('mass assignment: the body kept in a variable, with the sensitive fields it can reach', () => {
    withRepo(
        {
            'src/reservations.js': [
                'router.put("/:id", function (req, res) {',
                '  const data = req.body;',
                '  const maj = Object.assign(resa, data);',
                '  db.run("UPDATE reservations SET statut = ?, tarif = ?", [maj.statut, maj.tarif]);',
                '});',
                'router.post("/", function (req, res) {',
                '  const { motif, debut } = req.body;',
                '  Reservation.create({ motif, debut });',
                '});'
            ].join('\n')
        },
        (root) => {
            const facts = findRiskyPatterns(inventoryOf(root)).filter(
                (fact) => fact.kind === 'mass-assignment'
            );
            assert.deepEqual(at(facts), ['mass-assignment@src/reservations.js:3']);
            assert.match(facts[0]?.text ?? '', /through a variable.*status, price or owner/);
        }
    );
});

test('IDOR: a route that reads the user but never compares it with the owner is flagged', () => {
    withRepo(
        {
            'server.js': [
                'const express = require("express");',
                'const app = express();',
                'app.use("/api/reservations", require("./routes/reservations"));'
            ].join('\n'),
            'routes/reservations.js': [
                'const express = require("express");',
                'const router = express.Router();',
                'router.use(authentifier);',
                'router.post("/", function (req, res) {',
                '  db.run("INSERT INTO reservations (utilisateur_id) VALUES (?)", [req.utilisateur.id]);',
                '});',
                'router.get("/:id", function (req, res) {',
                '  const log = req.utilisateur.id;',
                '  db.get("SELECT * FROM reservations WHERE id = " + req.params.id, cb);',
                '});',
                'router.put("/:id", function (req, res) {',
                '  db.get("SELECT * FROM reservations WHERE id = ?", [req.params.id], function (e, resa) {',
                '    if (resa.utilisateur_id !== req.utilisateur.id) return res.sendStatus(403);',
                '  });',
                '});',
                'router.delete("/:id", function (req, res) {',
                '  db.run("DELETE FROM reservations WHERE id = ? AND utilisateur_id = ?", [req.params.id, req.utilisateur.id]);',
                '});',
                'router.patch("/:id", function (req, res) {',
                '  const user = req.utilisateur;',
                '  db.run("UPDATE reservations SET motif = ? WHERE id = ?", [req.body.motif, req.params.id]);',
                '});',
                'module.exports = router;'
            ].join('\n'),
            'middleware/authentification.js':
                'module.exports = function (req, res, next) { req.utilisateur = jwt.verify(req.headers.authorization, process.env.JWT_SECRET); next(); };'
        },
        (root) => {
            const routes = findRoutes(inventoryOf(root));
            const risk = (method: string, routePath: string) =>
                describeRouteRisks(
                    routes.find((route) => route.method === method && route.path === routePath)!
                );
            const idor = /no ownership or role comparison was found: possible IDOR/;
            assert.match(risk('GET', '/api/reservations/:id').join(), idor);
            assert.match(risk('PATCH', '/api/reservations/:id').join(), idor);
            assert.deepEqual(risk('PUT', '/api/reservations/:id'), []);
            assert.deepEqual(risk('DELETE', '/api/reservations/:id'), []);
        }
    );
});

test('the formatted section lists the credentials written in the files', () => {
    withRepo({'src/mail.js': 'const pass = process.env.SMTP_PASSWORD || "Mairie2024!x";'}, (root) => {
        const section = formatSecurityFacts(inventoryOf(root)).join('\n');
        assert.match(section, /### Credentials written in the files/);
        assert.doesNotMatch(section, /Mairie2024!x/);
    });
});

test('secrets: every reported value is masked, whatever its name, its quoting or the length of the line', () => {
    withRepo(
        {
            '.env': 'SMTP_PASS=Mairie2024!x\nDB_PASSWORD=mon mot 2024!\n',
            'src/key.js': 'const signer = "vB9kQ2mX7pL4nR8sT1uWz3Yc";',
            'src/mail.js': 'const t = { auth: { user: "a", pass: "Courrier2024!x" } };',
            'src/long.js':
                'const options = { host: "smtp.mairie.example", port: 587, secure: false, requireTLS: true, name: "mairie-reservation", apiKey: "Zx81kQ2mX7pL4nR8sT1uWz3YcAbCdEf99887766" };'
        },
        (root) => {
            const facts = findSecretLeads(inventoryOf(root));
            assert.deepEqual(at(facts), [
                'hardcoded-secret@.env:1',
                'hardcoded-secret@.env:2',
                'hardcoded-secret@src/key.js:1',
                'hardcoded-secret@src/long.js:1',
                'hardcoded-secret@src/mail.js:1'
            ]);
            assert.doesNotMatch(
                facts.map((fact) => fact.text).join('\n'),
                /Mairie2024|mon mot|vB9kQ|Courrier2024|Zx81k/
            );
        }
    );
});

test('secrets: one lead per line, and labels, selectors or sentences are not credentials', () => {
    withRepo(
        {
            'locales/en.json':
                '{\n  "password_hint": "At least 8 characters",\n  "token_expired": "Your session has expired, log in again."\n}',
            'src/form.js':
                'const labels = { passwordLabel: "Motdepasse-8", passwordSelector: "#password-input", passwordHelp: "8 characters at least" };',
            'src/a.js': 'const apiToken = "vB9kQ2mX7pL4nR8sT1uWz3Yc";',
            'docker-compose.yml': [
                'services:',
                '  db:',
                '    environment:',
                '      POSTGRES_PASSWORD: s3cr3t-Pass99',
                '      - MYSQL_PASSWORD=Autre-Pass42',
                '      POSTGRES_USER: reservations1',
                '      PASSWORD_FILE: /run/secrets/db',
                '      API_TOKEN: ${API_TOKEN}'
            ].join('\n')
        },
        (root) => {
            const facts = findSecretLeads(inventoryOf(root));
            assert.deepEqual(at(facts), [
                'hardcoded-secret@docker-compose.yml:4',
                'hardcoded-secret@docker-compose.yml:5',
                'hardcoded-secret@src/a.js:1'
            ]);
            assert.doesNotMatch(
                facts.map((fact) => fact.text).join('\n'),
                /s3cr3t-Pass99|Autre-Pass42|vB9kQ/
            );
        }
    );
});

test('JWT: a decode in an authentication file is a bypass only when it fills the request', () => {
    withRepo(
        {
            'src/auth/expiry.js': [
                'const claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });',
                'const exp = jwt.decode(token).exp;'
            ].join('\n')
        },
        (root) => {
            const decode = findRiskyPatterns(inventoryOf(root)).find((fact) => fact.line === 2);
            assert.doesNotMatch(decode?.text ?? '', /fills the logged-in user|authentication bypass/);
            assert.match(decode?.text ?? '', /in an authentication file: check its result/);
        }
    );
});

test('JWT: a decode kept in a variable that later fills the request is a bypass', () => {
    withRepo(
        {
            'src/middleware/authentification.js': [
                'function authentifier(req, res, next) {',
                '  const charge = jwt.decode(jeton);',
                '  if (!charge) return res.status(401).json({});',
                '  req.utilisateur = charge;',
                '  next();',
                '}'
            ].join('\n')
        },
        (root) => {
            const [decode] = findRiskyPatterns(inventoryOf(root)).filter((fact) => fact.kind === 'jwt');
            assert.match(decode?.text ?? '', /fills the logged-in user/);
        }
    );
});

test('mass assignment: res.status(…) is not a privileged field', () => {
    withRepo(
        {
            'src/notes.js': [
                'router.post("/", function (req, res) {',
                '  const note = Note.create({ ...req.body });',
                '  res.status(201).json(note);',
                '});'
            ].join('\n')
        },
        (root) => {
            const [fact] = findRiskyPatterns(inventoryOf(root)).filter(
                (candidate) => candidate.kind === 'mass-assignment'
            );
            assert.doesNotMatch(fact?.text ?? '', /privilege escalation/);
        }
    );
});

test('IDOR: logging the user, inserting with it or checking it is defined is not an ownership check', () => {
    withRepo(
        {
            'server.js': [
                'const express = require("express");',
                'const app = express();',
                'app.use("/api/reservations", require("./routes/reservations"));'
            ].join('\n'),
            'routes/reservations.js': [
                'const express = require("express");',
                'const router = express.Router();',
                'router.use(authentifier);',
                'router.put("/:id", function (req, res) {',
                '  db.run("INSERT INTO journal (utilisateur_id) VALUES (?)", [req.utilisateur.id]);',
                '  db.run("UPDATE reservations SET motif = ? WHERE id = ?", [req.body.motif, req.params.id]);',
                '});',
                'router.delete("/:id", function (req, res) {',
                '  console.log("user and reservation", req.utilisateur.id);',
                '  db.run("DELETE FROM reservations WHERE id = ?", [req.params.id]);',
                '});',
                'router.patch("/:id", function (req, res) {',
                '  if (req.utilisateur.id === undefined) return res.sendStatus(401);',
                '  db.run("UPDATE reservations SET motif = ? WHERE id = ?", [req.body.motif, req.params.id]);',
                '});',
                'router.post("/:id/annuler", function (req, res) {',
                '  db.run("UPDATE reservations SET statut = ? WHERE id = ? AND utilisateur_id = ?",',
                '    [req.body.statut, req.params.id, req.utilisateur.id]);',
                '});',
                'router.post("/:id/valider", function (req, res) {',
                '  if (req.utilisateur.id == req.body.proprietaire) { next(); }',
                '});',
                'module.exports = router;'
            ].join('\n'),
            'middleware/authentification.js':
                'module.exports = function (req, res, next) { req.utilisateur = jwt.verify(req.headers.authorization, process.env.JWT_SECRET); next(); };'
        },
        (root) => {
            const routes = findRoutes(inventoryOf(root));
            const risk = (method: string, routePath: string) =>
                describeRouteRisks(
                    routes.find((route) => route.method === method && route.path === routePath)!
                );
            const idor = /no ownership or role comparison was found: possible IDOR/;
            assert.match(risk('PUT', '/api/reservations/:id').join(), idor);
            assert.match(risk('DELETE', '/api/reservations/:id').join(), idor);
            assert.match(risk('PATCH', '/api/reservations/:id').join(), idor);
            assert.deepEqual(risk('POST', '/api/reservations/:id/annuler'), []);
            assert.deepEqual(risk('POST', '/api/reservations/:id/valider'), []);
        }
    );
});
