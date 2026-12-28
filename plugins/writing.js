import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

// Articles are markdown files with a small header (title, summary, date).
//   writing/  published: included in the built site
//   drafts/   private: shown by `npm run dev` only, ignored by git, never built
const ID = 'virtual:writing';
const RESOLVED = '\0' + ID;

const escape = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function readFolder(dir, draft) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md') && f.toLowerCase() !== 'readme.md')
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      if (!match) throw new Error(`${file} needs a header with title and summary`);
      const meta = Object.fromEntries(
        match[1].split('\n').filter(Boolean).map((line) => {
          const at = line.indexOf(':');
          return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
        })
      );
      if (!meta.title || !meta.summary) throw new Error(`${file} needs a title and a summary`);
      return {
        slug: file.replace(/\.md$/, ''),
        title: meta.title,
        summary: meta.summary,
        date: meta.date || '',
        order: Number(meta.order || 99),
        draft,
        html: marked.parse(match[2]),
      };
    });
}

export default function writing() {
  let root, base, serving, outDir;
  const load = () => {
    const published = readFolder(path.join(root, 'writing'), false);
    const drafts = serving ? readFolder(path.join(root, 'drafts'), true) : [];
    published.sort((a, b) => b.date.localeCompare(a.date));
    drafts.sort((a, b) => a.order - b.order);
    return [...published, ...drafts];
  };

  return {
    name: 'writing',
    configResolved(config) {
      root = config.root;
      base = config.base;
      serving = config.command === 'serve' && !config.isProduction;
      outDir = path.resolve(root, config.build.outDir);
    },
    resolveId: (id) => (id === ID ? RESOLVED : null),
    load(id) {
      if (id === RESOLVED) return `export default ${JSON.stringify(load())}`;
    },
    configureServer(server) {
      const folders = ['writing', 'drafts'].map((d) => path.join(root, d));
      server.watcher.add(folders);
      const refresh = (file) => {
        if (!file.endsWith('.md') || !folders.some((d) => file.startsWith(d))) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      };
      for (const event of ['add', 'change', 'unlink']) server.watcher.on(event, refresh);
    },
    // GitHub Pages has no server, so every article gets its own page and link preview.
    closeBundle() {
      if (serving) return;
      const indexFile = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexFile)) return;
      const index = fs.readFileSync(indexFile, 'utf8');
      const home = `https://agarwal-ishaan.github.io${base}`;
      const posts = load();
      for (const post of posts) {
        const url = `${home}writing/${post.slug}/`;
        const title = escape(`${post.title} | Ishaan Agarwal`);
        const summary = escape(post.summary);
        const page = index
          .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${title}</title>`)
          .replace(/(<meta name="description"\s+content=")[^"]*/, (_, a) => a + summary)
          .replace(/(<meta (?:property="og|name="twitter):title"\s+content=")[^"]*/g, (_, a) => a + title)
          .replace(/(<meta (?:property="og|name="twitter):description"\s+content=")[^"]*/g, (_, a) => a + summary)
          .replace(/(<meta property="og:type" content=")[^"]*/, (_, a) => a + 'article')
          .replace(/(<meta property="og:url" content=")[^"]*/, (_, a) => a + url)
          .replace(/(<link rel="canonical" href=")[^"]*/, (_, a) => a + url);
        const dir = path.join(outDir, 'writing', post.slug);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, 'index.html'), page);
      }
      const urls = [home, ...posts.map((p) => `${home}writing/${p.slug}/`)];
      fs.writeFileSync(
        path.join(outDir, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${u}</loc></url>`)
          .join('\n')}\n</urlset>\n`
      );
    },
  };
}
