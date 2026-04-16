const gulp        = require('gulp');
const sass        = require('sass');
const ts          = require('typescript');
const browserSync = require('browser-sync').create();
const path        = require('path');
const fs          = require('fs');
// Walk a directory recursively, returning absolute file paths
function walkDir(dir, ext) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  function walk(current) {
    fs.readdirSync(current).forEach((entry) => {
      const full = path.join(current, entry);
      if (fs.statSync(full).isDirectory()) {
        walk(full);
      } else if (!ext || full.endsWith(ext)) {
        results.push(full);
      }
    });
  }
  walk(dir);
  return results;
}

const ROOT  = __dirname;
const SRC   = path.join(ROOT, 'src');
const DIST  = path.join(ROOT, 'dist');

// ─── helpers ──────────────────────────────────────────────────────────────────
function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function copyFile(src, dest) {
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

// ─── clean ────────────────────────────────────────────────────────────────────
function clean(done) {
  fs.rmSync(DIST, { recursive: true, force: true });
  done();
}

// ─── styles ───────────────────────────────────────────────────────────────────
function styles(done) {
  const srcFile  = path.join(SRC, 'styles', 'main.scss');
  const outDir   = path.join(DIST, 'styles');
  ensureDir(outDir);

  try {
    const result = sass.compile(srcFile, {
      style: 'compressed',
      sourceMap: true,
    });

    const cssFile = path.join(outDir, 'main.min.css');
    const mapFile = cssFile + '.map';

    fs.writeFileSync(cssFile, result.css + `\n/*# sourceMappingURL=main.min.css.map */`);
    if (result.sourceMap) {
      fs.writeFileSync(mapFile, JSON.stringify(result.sourceMap));
    }

    console.log('[styles] main.min.css written');
    browserSync.reload('*.css');
  } catch (e) {
    console.error('[styles] ERROR:', e.message);
  }

  done();
}

// ─── scripts ──────────────────────────────────────────────────────────────────
function scripts(done) {
  const outDir = path.join(DIST, 'scripts');
  ensureDir(outDir);

  const configPath = path.join(ROOT, 'tsconfig.json');
  const configFile = ts.readConfigFile(configPath, ts.sys.readFile);
  const parsedConfig = ts.parseJsonConfigFileContent(
    configFile.config,
    ts.sys,
    ROOT
  );

  parsedConfig.options.outDir = outDir;

  const program = ts.createProgram(parsedConfig.fileNames, parsedConfig.options);
  const emitResult = program.emit();
  const allDiagnostics = ts.getPreEmitDiagnostics(program).concat(emitResult.diagnostics);

  allDiagnostics.forEach((diagnostic) => {
    if (diagnostic.file) {
      const { line, character } = ts.getLineAndCharacterOfPosition(diagnostic.file, diagnostic.start);
      const message = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n');
      console.error(`[scripts] ${diagnostic.file.fileName} (${line + 1},${character + 1}): ${message}`);
    } else {
      console.error('[scripts]', ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
    }
  });

  if (!emitResult.emitSkipped) {
    console.log('[scripts] TypeScript compiled successfully');
    walkDir(outDir, '.js').forEach((jsFile) => {
      if (jsFile.endsWith('.min.js')) return;
      const content  = fs.readFileSync(jsFile, 'utf8');
      const minPath  = jsFile.replace(/\.js$/, '.min.js');
      const minified = content
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/[^\n]*/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
      fs.writeFileSync(minPath, minified);
    });
  }

  done();
}

// ─── html ─────────────────────────────────────────────────────────────────────
function html(done) {
  const htmlFiles = walkDir(SRC, '.html');
  htmlFiles.forEach((srcFile) => {
    const rel  = path.relative(SRC, srcFile);
    const dest = path.join(DIST, rel);
    ensureDir(path.dirname(dest));
    let content = fs.readFileSync(srcFile, 'utf8');
    // Basic minification: remove HTML comments and condense whitespace
    content = content
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\n\s*\n/g, '\n')
      .trim();
    fs.writeFileSync(dest, content);
  });
  console.log(`[html] ${htmlFiles.length} file(s) processed`);
  browserSync.reload();
  done();
}

// ─── assets ───────────────────────────────────────────────────────────────────
function assets(done) {
  const assetsSrc = path.join(SRC, 'assets');
  if (!fs.existsSync(assetsSrc)) { done(); return; }

  const files = walkDir(assetsSrc);
  files.forEach((srcFile) => {
    if (fs.statSync(srcFile).isFile()) {
      const rel  = path.relative(assetsSrc, srcFile);
      const dest = path.join(DIST, 'assets', rel);
      copyFile(srcFile, dest);
    }
  });
  console.log(`[assets] ${files.length} file(s) copied`);
  done();
}

// ─── watch ────────────────────────────────────────────────────────────────────
function watch() {
  browserSync.init({ server: { baseDir: DIST }, port: 3000, open: true });

  fs.watch(path.join(SRC, 'styles'), { recursive: true }, (_, f) => {
    if (f && f.endsWith('.scss')) styles(() => {});
  });

  fs.watch(path.join(SRC, 'scripts'), { recursive: true }, (_, f) => {
    if (f && f.endsWith('.ts')) scripts(() => browserSync.reload());
  });

  fs.watch(SRC, { recursive: false }, (_, f) => {
    if (f && f.endsWith('.html')) html(() => {});
  });
}

// ─── exports ──────────────────────────────────────────────────────────────────
const build = gulp.series(clean, gulp.parallel(styles, scripts, html, assets));

exports.clean   = clean;
exports.styles  = styles;
exports.scripts = scripts;
exports.html    = html;
exports.assets  = assets;
exports.watch   = watch;
exports.build   = build;
exports.default = gulp.series(build, watch);
