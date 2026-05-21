# Go Typing Tutor

Practice typing real Go code with a VSCode-style assist mode, an on-screen keyboard, and per-snippet WPM/accuracy stats.

![Demo: typing `strings.HasPrefix`](docs/media/demo.gif)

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
| ![Snippet loaded](docs/media/02-snippet-loaded.png) <br>**Pick a snippet.** Category + max-lines filter; everything still untyped is dimmed. | ![Mid-typing](docs/media/03-mid-typing.png) <br>**Type along.** Typed characters brighten; live WPM / accuracy in the top-right. |
| ![Wrong key](docs/media/04-wrong-key.png) <br>**Mistakes are visible.** The expected character flashes red until you backspace and retry. | ![Results](docs/media/05-results.png) <br>**Snippet complete.** Stats + your personal best are saved per snippet. |

| ![Touch-typing help](docs/media/06-help.png) |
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

The screenshots and demo gif under `docs/media/` are produced by `scripts/media-capture/capture.mjs` against a running dev server:

```bash
bun run dev &                              # serve on 5174 if 5173 is busy
APP_URL=http://localhost:5174 \
  node scripts/media-capture/capture.mjs
# Optional: re-encode the recorded webm to gif/mp4 with ffmpeg.
```
