/* PinkCrab Function Constructors docs: code colouring, copy buttons, sidebar filter, mobile menu. */
(() => {
  const FUNCS = window.FC_FUNCS || {};
  const ALIASES = {
    Arrays: 'arrays', Arr: 'arrays',
    Strings: 'strings', Str: 'strings',
    Numbers: 'numbers', Num: 'numbers',
    GeneralFunctions: 'general', General: 'general', F: 'general',
    Comparisons: 'comparisons', Comp: 'comparisons', C: 'comparisons',
    Objects: 'objects', Obj: 'objects',
  };

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* PHP colouring. Comments that look like a value are shown as results. */
  const TOKEN = /(\/\*[\s\S]*?\*\/)|(\/\/[^\n]*)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")|(\$\w+)|((?:\\?[A-Za-z_]\w*\\)+\w+)|(\b\d+(?:\.\d+)?\b)|(\b(?:fn|function|use|as|return|yield|echo|new|foreach|while|for|if|else|elseif|true|false|null|NULL|static|class|array|string|int|float|bool|callable|iterable|mixed|object|void|print|instanceof|match|throw|try|catch|public|private|protected|readonly|Closure)\b)/g;
  const RESULT_LIKE = /^\/\/\/?\s*([\[\('"\d{-]|true\b|false\b|null\b|NULL\b|bool\(|int\(|float\(|string\(|array\()/;

  function lookup(group, alias, name) {
    const g = group || ALIASES[alias];
    if (g && FUNCS[`${g}/${name}`]) return FUNCS[`${g}/${name}`];
    const hits = Object.keys(FUNCS).filter(k => k.split('/')[1] === name);
    return hits.length === 1 ? FUNCS[hits[0]] : null;
  }

  function highlight(src) {
    const local = {};
    src.replace(/use\s+\\?PinkCrab\\FunctionConstructors\\(\w+)\s+as\s+(\w+)\s*;/g, (_, ns, alias) => { local[alias] = ALIASES[ns]; });
    let out = '', last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(src))) {
      out += esc(src.slice(last, m.index));
      const [tok, block, line, str, v, nsref, num, kw] = m;
      if (block) out += `<span class="t-doc">${esc(tok)}</span>`;
      else if (line) out += `<span class="${RESULT_LIKE.test(tok) ? 't-result' : 't-note'}">${esc(tok)}</span>`;
      else if (str) out += `<span class="t-str">${esc(tok)}</span>`;
      else if (v) out += `<span class="t-var">${esc(tok)}</span>`;
      else if (nsref) {
        const parts = tok.replace(/^\\/, '').split('\\');
        const name = parts.pop();
        const alias = parts.pop();
        const url = lookup(local[alias], alias, name);
        out += url ? `<a class="t-fn" href="${url}">${esc(tok)}</a>` : `<span class="t-fn">${esc(tok)}</span>`;
      } else if (num) out += `<span class="t-num">${esc(tok)}</span>`;
      else if (kw) out += `<span class="t-kw">${esc(tok)}</span>`;
      last = m.index + tok.length;
    }
    return out + esc(src.slice(last));
  }

  // Swap every Rouge code block for a coloured one with a copy button.
  document.querySelectorAll('main pre > code').forEach(code => {
    const pre = code.parentElement;
    const wrapper = pre.closest('figure.highlight, div.highlighter-rouge') || pre;
    const box = document.createElement('div');
    box.className = 'code';
    box.innerHTML = `<pre><code>${highlight(code.textContent.replace(/^\n+|\s+$/g, ''))}</code></pre><button class="copy" type="button">Copy</button>`;
    wrapper.replaceWith(box);
  });

  document.addEventListener('click', e => {
    const b = e.target.closest('.copy');
    if (!b) return;
    navigator.clipboard.writeText(b.parentElement.querySelector('code').textContent).then(() => {
      b.textContent = 'Copied';
      setTimeout(() => { b.textContent = 'Copy'; }, 1500);
    });
  });

  /* Sidebar ------------------------------------------------------------- */

  const nav = document.getElementById('index');
  const search = document.getElementById('search');
  const toggle = document.querySelector('.nav-toggle');
  const empty = nav && nav.querySelector('.empty');

  const current = nav && nav.querySelector('a[aria-current="page"]');
  if (current) current.scrollIntoView({ block: 'nearest' });

  function filter(q) {
    q = q.trim().toLowerCase();
    let shown = 0;
    nav.querySelectorAll('details').forEach(d => {
      let n = 0;
      d.querySelectorAll('li').forEach(li => {
        const hit = !q || li.dataset.search.toLowerCase().includes(q);
        li.hidden = !hit;
        if (hit) n++;
      });
      d.hidden = n === 0;
      d.querySelector('.count').textContent = n;
      if (q) d.open = n > 0;
      shown += n;
    });
    if (empty) empty.hidden = shown > 0;
  }

  if (nav && search) {
    search.addEventListener('input', () => {
      filter(search.value);
      if (search.value && window.matchMedia('(max-width: 64rem)').matches) { nav.classList.add('is-open'); toggle.setAttribute('aria-expanded', 'true'); }
    });
    search.addEventListener('keydown', e => {
      if (e.key === 'Enter') { const first = nav.querySelector('li:not([hidden]) a'); if (first) location.href = first.href; }
      if (e.key === 'Escape') { search.value = ''; filter(''); }
    });
    document.addEventListener('keydown', e => {
      if (e.key === '/' && document.activeElement !== search && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); search.focus(); }
    });
  }

  if (nav && toggle) {
    toggle.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
  }
})();
