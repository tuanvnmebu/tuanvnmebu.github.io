/* Pre-render the formulas of the reels and maps to inline SVG (MathJax, TeX fonts), so the pages need
   no math library at run time. Shared by every book.

   1. Reels: an element with a data-tex attribute, e.g.
          <div class="tex" data-tex="\nabla\cdot\boldsymbol F"></div>          (display style)
          <span class="lbl" data-key="dA" data-tex="\mathrm dA" data-inline></span>   (inline style)
      is filled with the SVG; the data-tex attribute stays, so the script can run again after any change.
   2. Maps (pages that call map3d): every $...$ inside a quoted JS string is collected into a hidden
          <div class="texlib"> ... </div>
      block (rewritten on every run), whose inline formulas lib/map3d.js draws on the canvas.

   Usage, from the repository root:
       npm install --prefix tools/tex                      (once)
       node tools/tex/render.cjs books/fsi                 (every sims/*.html of a book)
       node tools/tex/render.cjs books/fsi added-mass map-added-mass     (some pages)          */
const fs = require('fs'), path = require('path');
const { mathjax } = require('mathjax-full/js/mathjax.js');
const { TeX } = require('mathjax-full/js/input/tex.js');
const { SVG } = require('mathjax-full/js/output/svg.js');
const { liteAdaptor } = require('mathjax-full/js/adaptors/liteAdaptor.js');
const { RegisterHTMLHandler } = require('mathjax-full/js/handlers/html.js');
const { AllPackages } = require('mathjax-full/js/input/tex/AllPackages.js');

const adaptor = liteAdaptor();
RegisterHTMLHandler(adaptor);
const doc = mathjax.document('', {
  InputJax: new TeX({ packages: AllPackages.filter(p => !['bussproofs', 'autoload', 'require'].includes(p)) }),
  OutputJax: new SVG({ fontCache: 'local' })
});
const unesc = s => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function svgOf(tex, display) {
  const node = doc.convert(tex, { display });
  const svg = adaptor.innerHTML(node);
  if (/data-mjx-error|merror/.test(svg)) throw new Error('TeX error in: ' + tex);
  return svg.replace(/ role="img" focusable="false"/, ' aria-hidden="true"');
}

/* TeX inside the quoted strings of the page's scripts (JS escapes undone: '\\rho' -> \rho) */
function mapTex(src) {
  const found = new Set();
  const scripts = src.match(/<script>[\s\S]*?<\/script>/g) || [];
  scripts.forEach(sc => {
    if (!/map3d\(/.test(sc)) return;
    const STR = /'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"|`((?:\\.|[^`\\])*)`/g;
    let m;
    while ((m = STR.exec(sc))) {
      const lit = (m[1] ?? m[2] ?? m[3]).replace(/\\(.)/g, '$1');
      (lit.match(/\$[^$]+\$/g) || []).forEach(t => found.add(t.slice(1, -1)));
    }
  });
  return [...found];
}
const TEXLIB = /\n?<div class="texlib"[^>]*>[\s\S]*?<\/div><!-- \/texlib -->/;

function render(simsDir, only = []) {
  const files = fs.readdirSync(simsDir).filter(f => f.endsWith('.html') && (!only.length || only.includes(f.replace(/\.html$/, ''))));
  const RE = /<(div|span)(\s[^>]*?\bdata-tex="([^"]*)"[^>]*)>([\s\S]*?)<\/\1>/g;
  let total = 0;
  for (const f of files) {
    const p = path.join(simsDir, f);
    let src = fs.readFileSync(p, 'utf8'), n = 0;
    const tex = /map3d\(/.test(src) ? mapTex(src) : null;
    if (tex) {
      src = src.replace(TEXLIB, '');
      const block = '\n<div class="texlib" aria-hidden="true">' + tex.map(t => `<span class="lbl" data-tex="${esc(t)}" data-inline></span>`).join('') + '</div><!-- /texlib -->';
      src = src.replace(/(<canvas[^>]*>\s*<\/canvas>)/, `$1${block}`);
    }
    src = src.replace(RE, (m, tag, attrs, t) => { n++; return `<${tag}${attrs}>${svgOf(unesc(t), !/\bdata-inline\b/.test(attrs))}</${tag}>`; });
    fs.writeFileSync(p, src);
    if (n) { console.log(`${f}: ${n} formulas`); total += n; }
  }
  console.log(`done, ${total} formulas`);
}
module.exports = { render };

if (require.main === module) {
  const [book, ...only] = process.argv.slice(2);
  if (!book) { console.error('usage: node tools/tex/render.cjs books/<name> [page ...]'); process.exit(1); }
  render(path.resolve(book, 'sims'), only);
}
