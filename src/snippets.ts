export interface SnippetSource {
  repo: string;
  path: string;
  url: string;
  sha: string;
  license: string;
}

export interface Snippet {
  id: string;
  title?: string;
  category: string;
  tags: string[];
  source: SnippetSource;
  code: string;
  lines: number;
}

export type SnippetIndexEntry = Omit<Snippet, 'code'>;

// BASE_URL is '/' in dev and '/go-typing-tutor/' on GitHub Pages; it always ends with a slash.
const INDEX_URL = `${import.meta.env.BASE_URL}snippets/index.json`;

export async function loadIndex(): Promise<SnippetIndexEntry[]> {
  const res = await fetch(INDEX_URL);
  if (!res.ok) throw new Error(`Failed to load snippet index: ${res.status}`);
  const data = (await res.json()) as { snippets: SnippetIndexEntry[] };
  return data.snippets;
}

export async function loadSnippet(entry: SnippetIndexEntry): Promise<Snippet> {
  // index entry has category + id; file lives at <base>snippets/<category>/<id>.json
  const url = `${import.meta.env.BASE_URL}snippets/${entry.category}/${entry.id}.json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to load snippet ${entry.id}: ${res.status}`);
  return (await res.json()) as Snippet;
}
