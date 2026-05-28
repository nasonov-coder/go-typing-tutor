# Go Typing Tutor

[![CI](https://github.com/nasonov-coder/go-typing-tutor/actions/workflows/ci.yml/badge.svg)](https://github.com/nasonov-coder/go-typing-tutor/actions/workflows/ci.yml)

Practice typing real Go code with a VSCode-style assist mode, an on-screen keyboard, and per-snippet WPM/accuracy stats.

![Demo: typing `strings.HasPrefix`](docs/media/demo.webp)

## Highlights

- **Real Go snippets** from the standard library, popular OSS (cobra, gin, errgroup), and LeetCode solutions — each pinned to a commit SHA with license attribution.
- **Two typing modes.** *Literal* requires every keystroke. *IDE-assist* mirrors what VSCode does for you: auto-paired brackets, auto-indent after `{` / `\n`, swallowed trailing whitespace.
- **Syntax-highlighted with Shiki** while you type — correct characters light up, mistakes flash red.
- **On-screen keyboard** with finger-zone colors highlights the next key, so you can train muscle memory without looking down.
- **Per-snippet personal bests** stored in localStorage — WPM, accuracy, time, mistakes.
- **Touch-typing primer** built in (press `?`).

## Screenshots

| | |
|---|---|
| ![Snippet loaded](docs/media/02-snippet-loaded.webp) <br>**Pick a snippet.** Category + max-lines filter; everything still untyped is dimmed. | ![Mid-typing](docs/media/03-mid-typing.webp) <br>**Type along.** Typed characters brighten; live WPM / accuracy in the top-right. |
| ![Wrong key](docs/media/04-wrong-key.webp) <br>**Mistakes are visible.** The expected character flashes red until you backspace and retry. | ![Results](docs/media/05-results.webp) <br>**Snippet complete.** Stats + your personal best are saved per snippet. |

| ![Touch-typing help](docs/media/06-help.webp) |
|---|
| **Touch-typing reminders** (`?` to open). |

## Run it

```bash
bun install
bun run dev      # http://localhost:5173
bun run build    # production build into dist/
bun run lint
bun test
```

(Node + `npm` / `pnpm` work too; the lockfile is `bun.lock`.)

## Adding snippets

Snippets are hand-picked JSON files under `public/snippets/`. The full process — selection criteria, license rules, schema, and a worked example — lives in [`docs/ADDING_SNIPPETS.md`](docs/ADDING_SNIPPETS.md). After adding one:

```bash
bun run validate-snippets
```

## Regenerating the media

The screenshots and demo animation under `docs/media/` are produced by `scripts/media-capture/capture.mjs` against a running dev server, then encoded to WebP via `scripts/media-capture/encode-webp.sh` (requires `cwebp`, `img2webp`, and `ffmpeg` from libwebp + ffmpeg):

```bash
bun run dev &                              # serves on 5173 (or next free port)
APP_URL=http://localhost:5173 \
  node scripts/media-capture/capture.mjs   # writes PNGs + demo.webm
scripts/media-capture/encode-webp.sh       # PNG→WebP, WebM→animated WebP
```
