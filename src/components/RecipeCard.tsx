import {Bookmark, ArrowUpRight, UtensilsCrossed} from 'lucide-react';
import {useState} from 'react';
import {FoodCardTheme, Recipe} from '../models/Recipe';

interface RecipeCardProps {
  recipe: Recipe;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onSelect: (recipe: Recipe) => void;
}

const THEME_LABELS: Record<FoodCardTheme, string> = {
  'herb-linen': 'Herb Linen',
  'citrus-cream': 'Citrus Cream',
  'roast-espresso': 'Roast Espresso',
  'berry-compote': 'Berry Compote',
  'olive-stone': 'Olive Stone',
};

const SOURCE_LABELS: Record<Recipe['source'], string> = {
  studio: 'Studio Kitchen',
  themealdb: 'TheMealDB',
  submitted: 'Submitted',
};

export function RecipeCard({recipe, isSaved, onToggleSave, onSelect}: RecipeCardProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <article
      className="recipe-card group h-full"
      data-theme={recipe.cardTheme}
      aria-label={recipe.title}
    >
      {/* Visual Plate / Dish Frame */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EBE6DF]">
        {recipe.imageUrl && !imgFailed ? (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFECE4] via-[#E6E0D4] to-[#DCD4C6] p-6 text-center">
            <UtensilsCrossed size={28} className="text-[#57534E]" aria-hidden="true" />
            <span className="font-display text-base font-medium text-[#1A1917] line-clamp-2 max-w-[24ch]">
              {recipe.title}
            </span>
            <span className="text-xs text-[#57534E]">
              {recipe.cuisine} · {THEME_LABELS[recipe.cardTheme]}
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Clean unboxed metadata row (Zero-Pill Discipline) */}
          <div className="mb-2 flex items-center justify-between gap-2 text-xs font-medium text-[#57534E]">
            <div className="flex min-w-0 items-center gap-1.5 truncate">
              <span>{recipe.category}</span>
              <span aria-hidden="true">·</span>
              <span>{recipe.cuisine}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{recipe.getTotalTimeMinutes()} min</span>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(recipe.id);
              }}
              aria-label={isSaved ? `Remove ${recipe.title} from saved recipes` : `Save ${recipe.title}`}
              aria-pressed={isSaved}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border-0 bg-transparent text-[#57534E] hover:bg-stone-900/5 hover:text-[#1F4D3A] cursor-pointer transition-colors"
            >
              <Bookmark
                size={16}
                className={isSaved ? 'fill-[#1F4D3A] text-[#1F4D3A]' : ''}
              />
            </button>
          </div>

          <h3 className="font-display mb-2 text-lg font-semibold leading-snug text-[#1A1917]">
            <button
              type="button"
              onClick={() => onSelect(recipe)}
              className="border-0 bg-transparent p-0 text-left text-inherit hover:text-[#1F4D3A] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#1F4D3A]"
            >
              {recipe.title}
            </button>
          </h3>

          <p className="mb-4 line-clamp-2 text-sm leading-relaxed text-[#57534E]">
            {recipe.description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-stone-900/10 pt-3.5 text-xs text-[#57534E]">
          <div className="min-w-0 truncate">
            <span className="font-medium text-[#1A1917]">{recipe.chef.name}</span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span>{SOURCE_LABELS[recipe.source]}</span>
          </div>

          <button
            type="button"
            onClick={() => onSelect(recipe)}
            className="inline-flex items-center gap-1 border-0 bg-transparent p-0 text-xs font-semibold text-[#1F4D3A] hover:underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0"
          >
            Open Recipe
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
