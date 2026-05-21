# Adding snippets

This document is the instruction manual Claude Code follows when the user asks to add snippets to the typing tutor. Every snippet is added **manually** — there is no crawler.

## TL;DR for Claude

When the user says "add a snippet from X" or "add 5 stdlib snippets", do this for each:

1. Pick a function that fits the criteria below.
2. Pin the commit SHA and grab the source URL.
3. Run `gofmt` on the function body to normalize whitespace.
4. Write `public/snippets/<category>/<id>.json` matching the schema.
5. Append the entry to `public/snippets/index.json`.
6. Run `bun run validate-snippets` and fix any failures.

## Selection criteria

A snippet is one **self-contained Go function**. Pick functions that:

- Are **3–60 lines after gofmt** (the validator enforces this).
- Use **at most two external types** a beginner reader can't infer from context. Standard library types (`string`, `int`, `error`, `[]byte`, `context.Context`) don't count.
- Do **not** import C (`cgo`) or use `unsafe`.
- Are **not** in `_test.go`, `// Code generated`, or vendor directories.
- Are **idiomatic** — pick something that exemplifies a Go pattern (error wrapping, channel use, slice manipulation, table-driven logic) rather than one-line trivia.

### Things to avoid

- Functions that depend on a large struct definition above them — the reader will be confused.
- Boilerplate getters/setters.
- Functions whose only interesting behavior is a long format string.
- Tests, benchmarks, examples (`_test.go`, `Example*`, `Benchmark*`).

## License check

Only pull from these permissive licenses:

| License        | OK to use? | Attribution                          |
| -------------- | ---------- | ------------------------------------ |
| `BSD-3-Clause` | yes        | repo + path + SHA in `source.url`    |
| `MIT`          | yes        | repo + path + SHA in `source.url`    |
| `Apache-2.0`   | yes        | repo + path + SHA in `source.url`    |
| `MPL-2.0`      | yes        | repo + path + SHA in `source.url`    |
| `GPL` / `AGPL` | **NO**     | —                                    |

The validator only allows the four "yes" licenses. The UI surfaces the repo + path + license; that is the attribution.

## Source repos (suggested)

### Production OSS

- `golang/go` (BSD-3-Clause) — stdlib, best gofmt, broad coverage.
- `gin-gonic/gin` (MIT) — HTTP routing.
- `spf13/cobra`, `spf13/viper` (Apache-2.0) — CLI / config.
- `prometheus/prometheus` (Apache-2.0) — concurrency, metrics.
- `etcd-io/etcd` (Apache-2.0) — raft, kv.
- `go-gorm/gorm` (MIT) — generics, reflection.

### LeetCode solutions

- `halfrost/LeetCode-Go` (MIT) — well-formatted.
- `austingebauer/go-leetcode` (MIT).
- `hoanhan101/algo` (MIT).

## File layout

```
public/snippets/
├── index.json
├── stdlib/
│   └── <id>.json
├── libraries/
│   └── <id>.json
└── leetcode/
    └── <id>.json
```

`<category>` is one of `stdlib`, `libraries`, `leetcode`. Match the directory to the entry's `category` field.

## Snippet JSON schema

`public/snippets/<category>/<id>.json`:

```json
{
  "id": "stdlib-strings-trimprefix-001",
  "title": "strings.TrimPrefix",
  "category": "stdlib",
  "tags": ["strings", "predicate"],
  "source": {
    "repo": "golang/go",
    "path": "src/strings/strings.go",
    "url": "https://github.com/golang/go/blob/<sha>/src/strings/strings.go#L1234-L1240",
    "sha": "<full-sha>",
    "license": "BSD-3-Clause"
  },
  "code": "func TrimPrefix(s, prefix string) string {\n\tif HasPrefix(s, prefix) {\n\t\treturn s[len(prefix):]\n\t}\n\treturn s\n}\n",
  "lines": 6
}
```

### Field rules

- `id`: kebab-case, prefixed with category and module, e.g. `stdlib-strings-trimprefix-001`. Must be unique across all snippets.
- `title`: optional, human-readable.
- `category`: one of `stdlib`, `libraries`, `leetcode`. Must match the folder.
- `tags`: short list, lower-case. Stdlib snippets should include the package name (e.g. `"strings"`). LeetCode snippets should include `"leetcode"`, the problem slug, and an algorithm tag (`"dp"`, `"two-pointers"`, `"hash-map"`).
- `source.url`: a permalink with the SHA embedded — `https://github.com/<repo>/blob/<sha>/<path>#L<a>-L<b>`.
- `source.sha`: the full commit SHA from the same permalink.
- `code`: the gofmt-normalized function body, including the `func` signature, with a single trailing newline.
- `lines`: number of `\n` characters in `code`. The validator computes this; mismatches fail.

## Index manifest

`public/snippets/index.json`:

```json
{
  "snippets": [
    {
      "id": "stdlib-strings-trimprefix-001",
      "title": "strings.TrimPrefix",
      "category": "stdlib",
      "tags": ["strings", "predicate"],
      "source": { "...": "..." },
      "lines": 6
    }
  ]
}
```

Each entry mirrors the snippet file **except** for `code`. Keep the array sorted by `id`.

## Validation

After adding any snippet:

```bash
bun run validate-snippets
```

This checks:

- Every index entry has a matching file.
- Each file's `id` matches its index entry.
- The license is in the allowlist.
- `lines` matches the actual newline count.
- The snippet is 3–60 lines.
- The snippet ends with a trailing newline.

Fix any errors before reporting back to the user.

## Worked example: a stdlib snippet

1. Pick: `strings.TrimPrefix` in `golang/go` at SHA `8a7ee4d2b78a8e1e9bef02f50fa9d4e6b1b2c3d4` (example).
2. Open the file, find the function. It is 6 lines, simple, well-named — passes the criteria.
3. License is BSD-3-Clause — OK.
4. Run `gofmt` on the body (or trust the upstream — `golang/go` is always gofmt-clean).
5. Write `public/snippets/stdlib/stdlib-strings-trimprefix-001.json` with the schema above.
6. Append the index entry to `public/snippets/index.json`.
7. Run `bun run validate-snippets`. If any check fails, re-read the error and fix it.

## Worked example: a LeetCode snippet

1. Pick: Two Sum solution from `halfrost/LeetCode-Go` at SHA `<sha>`.
2. The function is ~15 lines, uses a `map[int]int` for O(n) lookup, no exotic types — passes.
3. License is MIT — OK.
4. Run `gofmt`.
5. Write `public/snippets/leetcode/leetcode-two-sum-001.json` with `category: "leetcode"`, tags `["leetcode", "two-sum", "hash-map"]`.
6. Append the index entry.
7. Run `bun run validate-snippets`.
