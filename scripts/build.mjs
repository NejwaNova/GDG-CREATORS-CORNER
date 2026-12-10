import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';
import postcss from 'postcss';
import tailwindcss from 'tailwindcss';
import autoprefixer from 'autoprefixer';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const ASSETS_DIR = path.join(DIST_DIR, 'assets');
const isWatch = process.argv.includes('--watch');

async function buildCss() {
  const inputPath = path.join(ROOT, 'src', 'index.css');
  const outputPath = path.join(ASSETS_DIR, 'app.css');
  const css = fs.readFileSync(inputPath, 'utf8');
  const result = await postcss([
    tailwindcss(path.join(ROOT, 'tailwind.config.js')),
    autoprefixer(),
  ]).process(css, {
    from: inputPath,
    to: outputPath,
  });
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  fs.writeFileSync(outputPath, result.css, 'utf8');
}

function buildHtml() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const updated = html
    .replace(
      '</head>',
      '    <link rel="stylesheet" href="/assets/app.css" />\n  </head>'
    )
    .replace(
      '<script type="module" src="/src/main.tsx"></script>',
      '<script type="module" src="/assets/app.js"></script>'
    );
  fs.mkdirSync(DIST_DIR, { recursive: true });
  fs.writeFileSync(path.join(DIST_DIR, 'index.html'), updated, 'utf8');
}

async function runBuild() {
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
  buildHtml();

  if (isWatch) {
    const ctx = await esbuild.context({
      entryPoints: [path.join(ROOT, 'src', 'main.tsx')],
      bundle: true,
      format: 'esm',
      jsx: 'automatic',
      sourcemap: true,
      outfile: path.join(ASSETS_DIR, 'app.js'),
      define: {
        'process.env.NODE_ENV': '"development"',
      },
    });
    await ctx.watch();
    await buildCss();
    console.log('Watching src/ for JS/CSS changes...');

    let cssTimer = null;
    fs.watch(path.join(ROOT, 'src'), { recursive: true }, () => {
      clearTimeout(cssTimer);
      cssTimer = setTimeout(() => {
        buildCss().catch((err) => console.error('CSS build error:', err));
      }, 80);
    });
  } else {
    await esbuild.build({
      entryPoints: [path.join(ROOT, 'src', 'main.tsx')],
      bundle: true,
      minify: true,
      format: 'esm',
      jsx: 'automatic',
      outfile: path.join(ASSETS_DIR, 'app.js'),
      define: {
        'process.env.NODE_ENV': '"production"',
      },
    });
    await buildCss();
    console.log('Built dist/ successfully.');
  }
}

runBuild().catch((err) => {
  console.error(err);
  process.exit(1);
});

