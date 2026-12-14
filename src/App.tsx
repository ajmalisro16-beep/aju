import {Globe, Loader2, RefreshCw, Search, UtensilsCrossed} from 'lucide-react';
import {FormEvent, useCallback, useEffect, useMemo, useState} from 'react';
import {DeliverablesVault} from './components/DeliverablesVault';
import {Navbar} from './components/Navbar';
import {RecipeCard} from './components/RecipeCard';
import {RecipeDetailModal} from './components/RecipeDetailModal';
import {RecipeSubmissionForm} from './components/RecipeSubmissionForm';
import {CURATED_RECIPES, HERO_IMAGE_PATH} from './data/curatedRecipes';
import {Recipe, RecipeData, RecipeSource} from './models/Recipe';
import {fetchTheMealDBBySearch, fetchTheMealDBRandomBatch} from './services/mealDbService';

const STORAGE_SUBMITTED_KEY = 'larder_submitted_recipes_v1';
const STORAGE_SAVED_KEY = 'larder_saved_recipe_ids_v1';

type SourceFilter = RecipeSource | 'all' | 'saved';
type SortOrder = 'newest' | 'prep-asc' | 'title-asc';

function loadSubmittedRecipes(): Recipe[] {
  try {
    const raw = localStorage.getItem(STORAGE_SUBMITTED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecipeData[];
    return parsed.map((item) => new Recipe(item));
  } catch {
    return [];
  }
}

function loadSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as string[];
  } catch {
    return [];
  }
}

export default function App() {
  const [submittedRecipes, setSubmittedRecipes] = useState<Recipe[]>(loadSubmittedRecipes);
  const [mealDbRecipes, setMealDbRecipes] = useState<Recipe[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>(loadSavedIds);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  // Gallery filter & DOM search state
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [maxPrepFilter, setMaxPrepFilter] = useState<number>(0);
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  // Async TheMealDB state
  const [mealDbQuery, setMealDbQuery] = useState('Arrabiata');
  const [isLoadingApi, setIsLoadingApi] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  // Persist submitted recipes & saved IDs
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_SUBMITTED_KEY,
        JSON.stringify(submittedRecipes.map((r) => r.toJSON()))
      );
    } catch {
      // Storage quota fallback
    }
  }, [submittedRecipes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Storage quota fallback
    }
  }, [savedIds]);

  const loadInitialMealDb = useCallback(async (signal?: AbortSignal) => {
    setIsLoadingApi(true);
    setApiError(null);
    try {
      const meals = await fetchTheMealDBRandomBatch(4, signal);
      setMealDbRecipes(meals);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setApiError('Unable to reach TheMealDB right now. Curated studio recipes remain available.');
    } finally {
      setIsLoadingApi(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadInitialMealDb(controller.signal);
    return () => controller.abort();
  }, [loadInitialMealDb]);

  const handleSearchMealDb = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoadingApi(true);
    setApiError(null);
    try {
      const results = await fetchTheMealDBBySearch(mealDbQuery);
      if (results.length === 0) {
        setApiError(`No meals matched "${mealDbQuery}" in TheMealDB.`);
      } else {
        setMealDbRecipes(results);
        setSourceFilter('themealdb');
      }
    } catch {
      setApiError('TheMealDB request failed. Check your network connection and retry.');
    } finally {
      setIsLoadingApi(false);
    }
  };

  const allRecipes = useMemo(() => {
    return [...submittedRecipes, ...CURATED_RECIPES, ...mealDbRecipes];
  }, [submittedRecipes, mealDbRecipes]);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const r of allRecipes) {
      set.add(r.category);
    }
    return Array.from(set);
  }, [allRecipes]);

  const filteredRecipes = useMemo(() => {
    const savedSet = new Set(savedIds);
    const filtered = allRecipes.filter((recipe) => {
      if (sourceFilter === 'saved' && !savedSet.has(recipe.id)) {
        return false;
      }
      return recipe.matchesFilter({
        query: searchQuery,
        category: categoryFilter,
        source: sourceFilter === 'saved' ? 'all' : sourceFilter,
        maxPrepTime: maxPrepFilter,
      });
    });

    return filtered.sort((a, b) => {
      if (sortOrder === 'prep-asc') {
        return a.getTotalTimeMinutes() - b.getTotalTimeMinutes();
      }
      if (sortOrder === 'title-asc') {
        return a.title.localeCompare(b.title);
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [allRecipes, savedIds, sourceFilter, searchQuery, categoryFilter, maxPrepFilter, sortOrder]);

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const handleAddRecipe = (newRecipe: Recipe) => {
    setSubmittedRecipes((prev) => [newRecipe, ...prev]);
    setSourceFilter('all');
  };

  const handleDeleteSubmitted = (id: string) => {
    setSubmittedRecipes((prev) => prev.filter((r) => r.id !== id));
    setSavedIds((prev) => prev.filter((item) => item !== id));
  };

  const scrollToSubmit = () => {
    const el = document.getElementById('submit-recipe');
    el?.scrollIntoView({behavior: 'smooth'});
  };

  return (
    <div id="top" className="min-h-screen bg-[#FAF8F4] text-[#1A1917]">
      <Navbar onSubmitJump={scrollToSubmit} />

      <main>
        {/* Section 1: Editorial Hero Split */}
        <section className="mx-auto max-w-[1240px] px-6 py-12 lg:py-16">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#1F4D3A]">
                  Culinary Recipe Archive · Studio Edition
                </p>
                <h1
                  className="font-display mb-5 text-4xl font-semibold leading-[1.08] tracking-tight text-[#1A1917] sm:text-5xl"
                  style={{textWrap: 'balance'}}
                >
                  Tested Kitchen Craft, Built with Modern Web Architecture
                </h1>
                <p className="mb-0 max-w-xl text-base leading-relaxed text-[#57534E]">
                  Browse seasonal studio recipes and live dishes fetched asynchronously from TheMealDB, scale ingredient quantities with TypeScript domain models, or submit your own validated recipe through our responsive Bootstrap form.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#gallery"
                  className="inline-flex items-center justify-center rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-[#173A2B] transition-colors whitespace-nowrap"
                >
                  Browse Recipe Gallery
                </a>
                <a
                  href="#submit-recipe"
                  className="inline-flex items-center justify-center rounded-lg border border-stone-900/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#1A1917] no-underline hover:bg-[#F2EEE6] transition-colors whitespace-nowrap"
                >
                  Submit a Recipe
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-stone-900/10 bg-[#EBE6DF] shadow-sm">
                {!heroImgFailed ? (
                  <img
                    src={HERO_IMAGE_PATH}
                    alt="Artisanal kitchen workbench with saffron risotto, fresh herbs, and heirloom tomatoes"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="h-full w-full object-cover aspect-[16/9] lg:aspect-auto"
                  />
                ) : (
                  <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 p-8 text-center">
                    <UtensilsCrossed size={36} className="text-[#57534E]" />
                    <span className="font-display text-xl text-[#1A1917]">Larder &amp; Table Kitchen</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: CSS Grid Recipe Gallery & TheMealDB Async Integration */}
        <section
          id="gallery"
          className="border-t border-stone-900/10 bg-white/60 py-14 lg:py-16"
          aria-labelledby="gallery-heading"
        >
          <div className="mx-auto max-w-[1240px] px-6">
            <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-[#1F4D3A]">
                  CSS Grid &amp; DOM Filtering
                </p>
                <h2 id="gallery-heading" className="font-display mb-0 text-3xl font-semibold text-[#1A1917]">
                  Recipe Gallery
                </h2>
              </div>
              <p className="mb-0 text-sm text-[#57534E] tabular-nums">
                Showing {filteredRecipes.length} of {allRecipes.length} recipes
              </p>
            </div>

            {/* Source Segmented Controls + Live Filters */}
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-stone-900/10 bg-white p-4 md:p-5 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div
                  role="tablist"
                  aria-label="Filter recipes by source"
                  className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-[#F2EEE6] p-1"
                >
                  {(
                    [
                      {id: 'all', label: 'All Recipes'},
                      {id: 'studio', label: 'Studio Kitchen'},
                      {id: 'themealdb', label: 'TheMealDB Live'},
                      {id: 'submitted', label: `Submitted (${submittedRecipes.length})`},
                      {id: 'saved', label: `Saved (${savedIds.length})`},
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={sourceFilter === tab.id}
                      onClick={() => setSourceFilter(tab.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold border-0 cursor-pointer transition-colors whitespace-nowrap ${
                        sourceFilter === tab.id
                          ? 'bg-white text-[#1A1917] shadow-xs'
                          : 'bg-transparent text-[#57534E] hover:text-[#1A1917]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-72">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#78716C]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    aria-label="Filter recipes by title, ingredient, or chef"
                    placeholder="Search title, ingredient, chef..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-lg border border-stone-900/15 bg-[#FAF8F4] py-2 pl-9 pr-3 text-sm text-[#1A1917] focus:border-[#1F4D3A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-3 border-t border-stone-900/10 pt-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="categoryFilter" className="mb-1 block text-xs font-semibold text-[#57534E]">
                    Category
                  </label>
                  <select
                    id="categoryFilter"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full rounded-lg border border-stone-900/15 bg-[#FAF8F4] px-3 py-2 text-sm text-[#1A1917]"
                  >
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="prepFilter" className="mb-1 block text-xs font-semibold text-[#57534E]">
                    Max Prep Time
                  </label>
                  <select
                    id="prepFilter"
                    value={maxPrepFilter}
                    onChange={(e) => setMaxPrepFilter(Number(e.target.value))}
                    className="w-full rounded-lg border border-stone-900/15 bg-[#FAF8F4] px-3 py-2 text-sm text-[#1A1917] tabular-nums"
                  >
                    <option value={0}>Any Prep Time</option>
                    <option value={15}>Under 15 minutes</option>
                    <option value={30}>Under 30 minutes</option>
                    <option value={45}>Under 45 minutes</option>
                    <option value={60}>Under 60 minutes</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sortOrder" className="mb-1 block text-xs font-semibold text-[#57534E]">
                    Sort Order
                  </label>
                  <select
                    id="sortOrder"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value as SortOrder)}
                    className="w-full rounded-lg border border-stone-900/15 bg-[#FAF8F4] px-3 py-2 text-sm text-[#1A1917]"
                  >
                    <option value="newest">Recently Added</option>
                    <option value="prep-asc">Fastest Total Time</option>
                    <option value="title-asc">Alphabetical (A–Z)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* TheMealDB Async Fetch Bar */}
            <div
              id="themealdb-explorer"
              className="mb-8 flex flex-col justify-between gap-4 rounded-xl border border-stone-900/10 bg-[#F2EEE6]/70 p-4 md:flex-row md:items-center"
            >
              <div className="flex items-center gap-3">
                <Globe size={18} className="text-[#1F4D3A] shrink-0" aria-hidden="true" />
                <div>
                  <p className="mb-0 text-sm font-semibold text-[#1A1917]">
                    TheMealDB Async Recipe Fetcher
                  </p>
                  <p className="mb-0 text-xs text-[#57534E]">
                    Queries <code className="font-mono">themealdb.com/api/json/v1/1</code> and hydrates results into <code className="font-mono">Recipe</code> instances.
                  </p>
                </div>
              </div>

              <form onSubmit={handleSearchMealDb} className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  aria-label="Search TheMealDB API by dish keyword"
                  value={mealDbQuery}
                  onChange={(e) => setMealDbQuery(e.target.value)}
                  placeholder="e.g. Salmon, Curry, Tart..."
                  className="rounded-lg border border-stone-900/15 bg-white px-3 py-2 text-sm text-[#1A1917] focus:border-[#1F4D3A] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isLoadingApi}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1F4D3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173A2B] disabled:opacity-60 border-0 cursor-pointer whitespace-nowrap"
                >
                  {isLoadingApi ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                  Fetch Meals
                </button>
                <button
                  type="button"
                  disabled={isLoadingApi}
                  onClick={() => void loadInitialMealDb()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#1A1917] hover:bg-[#FAF8F4] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw size={13} />
                  Random 4
                </button>
              </form>
            </div>

            {apiError && (
              <div
                role="alert"
                className="mb-6 flex items-center justify-between gap-4 rounded-xl border border-amber-800/20 bg-amber-50 px-4 py-3 text-sm text-amber-950"
              >
                <span>{apiError}</span>
                <button
                  type="button"
                  onClick={() => void loadInitialMealDb()}
                  className="rounded-md border border-amber-900/20 bg-white px-3 py-1 text-xs font-semibold text-amber-950 cursor-pointer shrink-0"
                >
                  Retry
                </button>
              </div>
            )}

            {/* CSS Grid Recipe Gallery */}
            {filteredRecipes.length > 0 ? (
              <div className="recipe-gallery-grid">
                {filteredRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    isSaved={savedIds.includes(recipe.id)}
                    onToggleSave={handleToggleSave}
                    onSelect={setSelectedRecipe}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-stone-900/10 bg-white p-12 text-center">
                <p className="font-display mb-2 text-xl font-medium text-[#1A1917]">
                  No matching recipes found
                </p>
                <p className="mb-4 text-sm text-[#57534E]">
                  Adjust your search keywords, category, or preparation time filter.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setCategoryFilter('All');
                    setMaxPrepFilter(0);
                    setSourceFilter('all');
                  }}
                  className="rounded-lg bg-[#1F4D3A] px-4 py-2 text-xs font-semibold text-white border-0 cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Section 3: Responsive HTML5 + Bootstrap Recipe Submission Studio */}
        <RecipeSubmissionForm onAddRecipe={handleAddRecipe} />

        {/* Section 4: Engineering & Operations Deliverables Vault (EX1-EX12) */}
        <DeliverablesVault />
      </main>

      <footer className="border-t border-stone-900/10 bg-[#FAF8F4] py-10">
        <div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-4 px-6 text-xs text-[#57534E] sm:flex-row sm:items-center">
          <p className="mb-0">
            Larder &amp; Table · Culinary Recipe Archive &amp; Web Engineering Studio
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#gallery" className="text-[#57534E] no-underline hover:text-[#1A1917]">
              Gallery
            </a>
            <a href="#submit-recipe" className="text-[#57534E] no-underline hover:text-[#1A1917]">
              Submit Recipe
            </a>
            <a href="#deliverables" className="text-[#57534E] no-underline hover:text-[#1A1917]">
              Deliverables
            </a>
          </div>
        </div>
      </footer>

      <RecipeDetailModal
        recipe={selectedRecipe}
        onClose={() => setSelectedRecipe(null)}
        onDeleteSubmitted={handleDeleteSubmitted}
      />
    </div>
  );
}
