/* Pre-render the formulas of the reels to inline SVG, so the reels need no math library at run time.
   In sims/*.html, write an element with a data-tex attribute, for example
       <div class="tex" data-tex="\nabla\cdot\boldsymbol F"></div>          (display style)
       <span class="tex" data-tex="\mathrm dA" data-inline></span>          (inline style)
   This script fills the element with the MathJax SVG (TeX fonts) and keeps the data-tex attribute,
   so it can be run again after any change.
   Usage, from the book folder:
       npm install --prefix tools/tex         (once)
       node tools/tex/render.cjs              (every sims/*.html)
       node tools/tex/render.cjs int-double   (one reel)                                         */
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
function svgOf(tex, display) {
  const node = doc.convert(tex, { display });
  const svg = adaptor.innerHTML(node);                // the <svg> inside <mjx-container>
  if (/data-mjx-error|merror/.test(svg)) throw new Error('TeX error in: ' + tex);
  return svg.replace(/ role="img" focusable="false"/, ' aria-hidden="true"');
}
const SIMS = path.join(__dirname, '..', '..', 'sims');
const only = process.argv.slice(2);
const files = fs.readdirSync(SIMS).filter(f => f.endsWith('.html') && (!only.length || only.includes(f.replace(/\.html$/, ''))));
const RE = /<(div|span)(\s[^>]*?\bdata-tex="([^"]*)"[^>]*)>([\s\S]*?)<\/\1>/g;
let total = 0;
for (const f of files) {
  const p = path.join(SIMS, f), src = fs.readFileSync(p, 'utf8');
  let n = 0;
  const out = src.replace(RE, (m, tag, attrs, tex, inner) => {
    n++;
    return `<${tag}${attrs}>${svgOf(unesc(tex), !/\bdata-inline\b/.test(attrs))}</${tag}>`;
  });
  if (n) { fs.writeFileSync(p, out); console.log(`${f}: ${n} formulas`); total += n; }
}
console.log(`done, ${total} formulas`);
