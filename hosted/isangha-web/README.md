# iSangha web (hosted)

Static Expo web build of `apps/mobile`, published as **isangha-345f-9251** on Grok Build (private).

Rebuild from repo root:

```bash
pnpm export:web
```

Or from this folder:

```bash
pnpm run build
```

Serve locally for smoke tests:

```bash
python3 -m http.server 43961 --bind 127.0.0.1 --directory .
```