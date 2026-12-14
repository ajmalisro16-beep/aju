import {Check, Copy, Download, GitBranch, Play} from 'lucide-react';
import {useMemo, useState} from 'react';

type DeliverableTab = 'oop' | 'scripts' | 'git-pages';

const OOP_SOURCE_SNIPPET = `// src/models/Ingredient.ts & Chef.ts & Recipe.ts
export class Ingredient {
  constructor(public readonly data: IngredientData) {}
  scale(factor: number): Ingredient {
    return new Ingredient({
      ...this.data,
      quantity: this.data.quantity !== null
        ? Math.round(this.data.quantity * factor * 100) / 100
        : null,
    });
  }
  format(): string {
    return [this.data.quantity, this.data.unit, this.data.name].filter(Boolean).join(" ");
  }
}

export class Chef {
  constructor(public readonly id: string, public readonly name: string, public readonly specialty: string) {}
  getByline(): string { return \`\${this.name} · \${this.specialty}\`; }
}

export class Recipe {
  scaleIngredients(targetServings: number): Ingredient[] {
    const factor = Math.max(1, targetServings) / this.servings;
    return this.ingredients.map((ing) => ing.scale(factor));
  }
  static fromTheMealDB(raw: TheMealDBRawMeal): Recipe { /* maps 20 strIngredient/strMeasure fields */ }
}`;

const RENAME_SCRIPT = `#!/usr/bin/env bash
# scripts/rename_recipe_images.sh (EX9)
set -euo pipefail
TARGET_DIR="\${1:-./src/assets/images}"
DRY_RUN="\${2:-}"
COUNTER=1

slugify() {
  echo "$1" | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g' | sed -E 's/^-+|-+$//g'
}

for filepath in "$TARGET_DIR"/*.{jpg,jpeg,png,webp,JPG,PNG}; do
  [[ -e "$filepath" ]] || continue
  filename="$(basename "$filepath")"
  ext="$(echo "\${filename##*.}" | tr '[:upper:]' '[:lower:]')"
  slug="$(slugify "\${filename%.*}")"
  new_name="recipe-$(printf "%03d" "$COUNTER")-\${slug}.\${ext}"
  [[ "$DRY_RUN" == "--dry-run" ]] && echo "WOULD RENAME: $filename -> $new_name" || mv -n "$filepath" "$TARGET_DIR/$new_name"
  COUNTER=$((COUNTER + 1))
done`;

const CRON_CONFIG = `# config/recipe-backup.cron (EX10)
# Runs nightly at 02:00 UTC, compresses SQL/JSON snapshot, verifies SHA-256, prunes >14 days
SHELL=/bin/bash
BACKUP_ROOT=/var/backups/larder-table
RETENTION_DAYS=14

0 2 * * * /opt/larder-table/scripts/backup_recipes_db.sh >> /var/log/larder-backup-cron.log 2>&1`;

const GITHUB_PAGES_WORKFLOW = `# .github/workflows/deploy.yml (EX12)
name: Deploy Recipe Site to GitHub Pages
on:
  push:
    branches: [main]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "22", cache: npm }
      - run: npm ci && npm run build
      - uses: actions/upload-pages-artifact@v3
        with: { path: ./dist }
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/deploy-pages@v4`;

const DEFAULT_FILENAMES = [
  'IMG_042 Saffron Risotto.JPG',
  'Sourdough Tartine (Final).png',
  'Matcha Tiramisu_02.JPEG',
  'Crispy SeaBass Plate.webp',
].join('\n');

const GIT_BRANCH_HISTORY = [
  {
    branch: 'main',
    commit: 'a4f9c21',
    title: 'Initial editorial scaffold & CSS Grid recipe gallery',
    experiments: 'EX1, EX3, EX4',
  },
  {
    branch: 'feature/bootstrap-form-validation',
    commit: 'c82e104',
    title: 'Responsive Bootstrap 5 submission form with JS field validators',
    experiments: 'EX2, EX5, EX6',
  },
  {
    branch: 'feature/oop-models-and-themealdb',
    commit: 'd19b77a',
    title: 'TypeScript Recipe, Ingredient, Chef classes & async TheMealDB client',
    experiments: 'EX7, EX8',
  },
  {
    branch: 'feature/ops-scripts-and-pages-ci',
    commit: 'e903f58',
    title: 'Batch image rename shell script, nightly backup cron, PR template & Pages CI',
    experiments: 'EX9, EX10, EX11, EX12',
  },
];

function slugifyJs(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function DeliverablesVault() {
  const [activeTab, setActiveTab] = useState<DeliverableTab>('oop');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [rawFilesInput, setRawFilesInput] = useState(DEFAULT_FILENAMES);
  const [dryRunOutput, setDryRunOutput] = useState<string[] | null>(null);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked in sandbox fallback ignored silently
    }
  };

  const handleDownload = (filename: string, content: string) => {
    const blob = new Blob([content], {type: 'text/plain;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const simulatedRenameLines = useMemo(() => {
    return rawFilesInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((filename, index) => {
        const lastDot = filename.lastIndexOf('.');
        const stem = lastDot > 0 ? filename.slice(0, lastDot) : filename;
        const ext = lastDot > 0 ? filename.slice(lastDot + 1).toLowerCase() : 'jpg';
        const padded = String(index + 1).padStart(3, '0');
        return `${filename}  ->  recipe-${padded}-${slugifyJs(stem)}.${ext}`;
      });
  }, [rawFilesInput]);

  return (
    <section
      id="deliverables"
      className="border-t border-stone-900/10 bg-[#FAF8F4] py-16 lg:py-20"
      aria-labelledby="deliverables-heading"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#1F4D3A]">
              Engineering &amp; Operations Deliverables
            </p>
            <h2
              id="deliverables-heading"
              className="font-display mb-2 text-3xl font-semibold text-[#1A1917]"
              style={{textWrap: 'balance'}}
            >
              Source Modules, Automation Scripts &amp; Release Pipeline
            </h2>
            <p className="mb-0 text-sm leading-relaxed text-[#57534E]">
              Inspect and download the project&apos;s TypeScript classes, bash batch-renaming script, nightly cron backup configuration, and GitHub Pages deployment workflow.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Deliverable categories"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-stone-900/10 bg-[#F2EEE6] p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'oop'}
              onClick={() => setActiveTab('oop')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold border-0 cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'oop'
                  ? 'bg-white text-[#1A1917] shadow-sm'
                  : 'bg-transparent text-[#57534E] hover:text-[#1A1917]'
              }`}
            >
              TypeScript OOP
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'scripts'}
              onClick={() => setActiveTab('scripts')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold border-0 cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'scripts'
                  ? 'bg-white text-[#1A1917] shadow-sm'
                  : 'bg-transparent text-[#57534E] hover:text-[#1A1917]'
              }`}
            >
              Shell &amp; Cron
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'git-pages'}
              onClick={() => setActiveTab('git-pages')}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold border-0 cursor-pointer transition-colors whitespace-nowrap ${
                activeTab === 'git-pages'
                  ? 'bg-white text-[#1A1917] shadow-sm'
                  : 'bg-transparent text-[#57534E] hover:text-[#1A1917]'
              }`}
            >
              Git &amp; GitHub Pages
            </button>
          </div>
        </div>

        {activeTab === 'oop' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-4">
              <div className="rounded-2xl border border-stone-900/10 bg-white p-6">
                <h3 className="font-display mb-2 text-lg font-semibold text-[#1A1917]">
                  01. Recipe, Ingredient &amp; Chef
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-[#57534E]">
                  Strict object-oriented TypeScript models located in <code className="font-mono text-xs">src/models/</code> power form parsing, servings scaling, and TheMealDB hydration.
                </p>
                <dl className="m-0 space-y-3 border-t border-stone-900/10 pt-4 text-xs">
                  <div>
                    <dt className="font-semibold text-[#1A1917]">Ingredient.ts</dt>
                    <dd className="mb-0 text-[#57534E]">
                      Parses quantity/unit strings, formats fractions, and scales measurements proportionally.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#1A1917]">Chef.ts</dt>
                    <dd className="mb-0 text-[#57534E]">
                      Encapsulates attribution, culinary specialty, studio location, and credential formatting.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#1A1917]">Recipe.ts</dt>
                    <dd className="mb-0 text-[#57534E]">
                      Computes total time, filters dynamically, scales ingredients, and maps raw TheMealDB JSON.
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="lg:col-span-8 rounded-2xl border border-stone-900/10 bg-[#1A1917] text-[#FAF8F4] overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs">
                <span className="font-mono text-stone-300">src/models/Recipe.ts · Ingredient.ts · Chef.ts</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopy('oop', OOP_SOURCE_SNIPPET)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/10 cursor-pointer"
                  >
                    {copiedId === 'oop' ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === 'oop' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
              <pre className="m-0 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-stone-200">
                <code>{OOP_SOURCE_SNIPPET}</code>
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'scripts' && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Interactive Dry-Run Simulator */}
            <div className="lg:col-span-5 rounded-2xl border border-stone-900/10 bg-white p-6">
              <h3 className="font-display mb-2 text-lg font-semibold text-[#1A1917]">
                Batch Image Rename Dry-Run
              </h3>
              <p className="mb-3 text-xs leading-relaxed text-[#57534E]">
                Test the exact normalization logic implemented in <code className="font-mono">scripts/rename_recipe_images.sh</code>.
              </p>
              <label htmlFor="simFilenames" className="mb-1.5 block text-xs font-semibold text-[#1A1917]">
                Input Filenames
              </label>
              <textarea
                id="simFilenames"
                rows={4}
                value={rawFilesInput}
                onChange={(e) => setRawFilesInput(e.target.value)}
                className="mb-3 w-full rounded-lg border border-stone-900/15 bg-[#FAF8F4] p-3 font-mono text-xs text-[#1A1917]"
              />
              <button
                type="button"
                onClick={() => setDryRunOutput(simulatedRenameLines)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1F4D3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173A2B] border-0 cursor-pointer"
              >
                <Play size={13} />
                Run Dry-Run Preview
              </button>

              {dryRunOutput && (
                <div className="mt-4 rounded-xl border border-stone-900/10 bg-[#1A1917] p-3.5 font-mono text-xs text-stone-200">
                  {dryRunOutput.map((line, i) => (
                    <div key={i} className="truncate py-0.5">
                      {line}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Shell & Cron Code Panels */}
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-2xl border border-stone-900/10 bg-[#1A1917] text-[#FAF8F4] overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs">
                  <span className="font-mono text-stone-300">scripts/rename_recipe_images.sh</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownload('rename_recipe_images.sh', RENAME_SCRIPT)}
                      className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/10 cursor-pointer"
                    >
                      <Download size={13} />
                      Download
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy('rename', RENAME_SCRIPT)}
                      className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/10 cursor-pointer"
                    >
                      {copiedId === 'rename' ? <Check size={13} /> : <Copy size={13} />}
                      {copiedId === 'rename' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>
                <pre className="m-0 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-stone-200">
                  <code>{RENAME_SCRIPT}</code>
                </pre>
              </div>

              <div className="rounded-2xl border border-stone-900/10 bg-[#1A1917] text-[#FAF8F4] overflow-hidden">
                <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs">
                  <span className="font-mono text-stone-300">config/recipe-backup.cron</span>
                  <button
                    type="button"
                    onClick={() => handleDownload('recipe-backup.cron', CRON_CONFIG)}
                    className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/10 cursor-pointer"
                  >
                    <Download size={13} />
                    Download
                  </button>
                </div>
                <pre className="m-0 overflow-x-auto p-4 font-mono text-xs leading-relaxed text-stone-200">
                  <code>{CRON_CONFIG}</code>
                </pre>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'git-pages' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 rounded-2xl border border-stone-900/10 bg-white p-6">
              <div className="mb-4 flex items-center gap-2">
                <GitBranch size={18} className="text-[#1F4D3A]" />
                <h3 className="font-display mb-0 text-lg font-semibold text-[#1A1917]">
                  Feature Branch &amp; PR Workflow
                </h3>
              </div>
              <ol className="m-0 list-none space-y-4 p-0">
                {GIT_BRANCH_HISTORY.map((item) => (
                  <li key={item.commit} className="border-b border-stone-900/10 pb-3 last:border-0 last:pb-0">
                    <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-medium text-[#1F4D3A]">{item.branch}</span>
                      <span className="font-mono text-[#78716C] tabular-nums">{item.commit}</span>
                    </div>
                    <p className="mb-1 text-sm font-medium text-[#1A1917]">{item.title}</p>
                    <span className="text-xs text-[#57534E]">Covers {item.experiments}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-stone-900/10 bg-[#1A1917] text-[#FAF8F4] overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs">
                <span className="font-mono text-stone-300">.github/workflows/deploy.yml</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownload('deploy.yml', GITHUB_PAGES_WORKFLOW)}
                    className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/10 cursor-pointer"
                  >
                    <Download size={13} />
                    Download
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy('pages', GITHUB_PAGES_WORKFLOW)}
                    className="inline-flex items-center gap-1 rounded-md border border-white/15 bg-white/5 px-2.5 py-1 text-xs text-white hover:bg-white/10 cursor-pointer"
                  >
                    {copiedId === 'pages' ? <Check size={13} /> : <Copy size={13} />}
                    {copiedId === 'pages' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
              <pre className="m-0 overflow-x-auto p-5 font-mono text-xs leading-relaxed text-stone-200">
                <code>{GITHUB_PAGES_WORKFLOW}</code>
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
