# Publishing an article

1. Write in `drafts/`. Drafts show on the site when you run `npm run dev` and nowhere else. Git ignores that folder.
2. When it is ready, move the file here and add a `date:` line such as `date: 2027-01-05`.
3. Run `npm run deploy`.

The file name becomes the address: `agent-that-checks-sources.md` is served at `/writing/agent-that-checks-sources/`.
