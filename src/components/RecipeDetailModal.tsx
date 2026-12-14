import {Minus, Plus, Trash2, UtensilsCrossed, X} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Recipe} from '../models/Recipe';

interface RecipeDetailModalProps {
  recipe: Recipe | null;
  onClose: () => void;
  onDeleteSubmitted?: (id: string) => void;
}

export function RecipeDetailModal({recipe, onClose, onDeleteSubmitted}: RecipeDetailModalProps) {
  const [servings, setServings] = useState(recipe?.servings ?? 2);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    if (recipe) {
      setServings(recipe.servings);
      setImgFailed(false);
    }
  }, [recipe]);

  useEffect(() => {
    if (!recipe) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [recipe, onClose]);

  if (!recipe) return null;

  // Directly invokes the TypeScript Recipe.scaleIngredients() class method
  const scaledIngredients = recipe.scaleIngredients(servings);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-stone-900/10 bg-[#FAF8F4] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-stone-900/10 bg-[#FAF8F4]/95 px-6 py-4 backdrop-blur-sm">
          <div className="min-w-0 text-xs font-medium text-[#57534E]">
            <span>{recipe.category}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span>{recipe.cuisine}</span>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">
              Prep {recipe.prepTimeMinutes} min / Cook {recipe.cookTimeMinutes} min
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close recipe detail"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-900/15 bg-white text-[#1A1917] hover:bg-[#F2EEE6] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6 md:p-8">
          <div className="mb-6 grid gap-6 md:grid-cols-12 items-start">
            <div className="md:col-span-5 overflow-hidden rounded-xl border border-stone-900/10 bg-[#EBE6DF] aspect-[4/3]">
              {recipe.imageUrl && !imgFailed ? (
                <img
                  src={recipe.imageUrl}
                  alt={recipe.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center">
                  <UtensilsCrossed size={28} className="text-[#57534E]" />
                  <span className="font-display text-sm text-[#1A1917]">{recipe.title}</span>
                </div>
              )}
            </div>

            <div className="md:col-span-7">
              <h2
                id="recipe-modal-title"
                className="font-display mb-3 text-2xl md:text-3xl font-semibold leading-tight text-[#1A1917]"
              >
                {recipe.title}
              </h2>
              <p className="mb-4 text-sm leading-relaxed text-[#57534E]">{recipe.description}</p>

              <div className="border-t border-stone-900/10 pt-3 text-xs text-[#57534E]">
                <p className="mb-1">
                  <span className="font-semibold text-[#1A1917]">Chef Attribution:</span>{' '}
                  {recipe.chef.getByline()}
                </p>
                <p className="mb-0">{recipe.chef.getCredentials()}</p>
              </div>
            </div>
          </div>

          <div className="grid gap-8 border-t border-stone-900/10 pt-6 md:grid-cols-12">
            {/* Ingredients Column with Live Class Scaling */}
            <div className="md:col-span-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="font-display mb-0 text-lg font-semibold text-[#1A1917]">
                  Ingredients
                </h3>
                <div className="inline-flex items-center gap-2 rounded-lg border border-stone-900/15 bg-white px-2 py-1">
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.max(1, s - 1))}
                    aria-label="Decrease servings"
                    className="inline-flex h-6 w-6 items-center justify-center rounded border-0 bg-transparent text-[#1A1917] hover:bg-[#F2EEE6] cursor-pointer"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="font-mono text-xs font-medium tabular-nums text-[#1A1917] whitespace-nowrap">
                    {servings} serv
                  </span>
                  <button
                    type="button"
                    onClick={() => setServings((s) => Math.min(24, s + 1))}
                    aria-label="Increase servings"
                    className="inline-flex h-6 w-6 items-center justify-center rounded border-0 bg-transparent text-[#1A1917] hover:bg-[#F2EEE6] cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <ul className="m-0 list-none space-y-2.5 p-0 text-sm text-[#1A1917]">
                {scaledIngredients.map((ing, idx) => (
                  <li
                    key={`${ing.name}-${idx}`}
                    className="flex items-baseline justify-between gap-2 border-b border-stone-900/5 pb-2 tabular-nums"
                  >
                    <span>{ing.format()}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Preparation Method */}
            <div className="md:col-span-7">
              <h3 className="font-display mb-4 text-lg font-semibold text-[#1A1917]">
                Preparation Method
              </h3>
              <ol className="m-0 list-none space-y-4 p-0 text-sm leading-relaxed text-[#1A1917]">
                {recipe.instructions.map((step, index) => (
                  <li key={index} className="flex gap-3.5">
                    <span className="font-mono mt-0.5 text-xs font-medium tabular-nums text-[#1F4D3A] shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              {recipe.source === 'submitted' && onDeleteSubmitted && (
                <div className="mt-8 border-t border-stone-900/10 pt-4 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteSubmitted(recipe.id);
                      onClose();
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-red-800/20 bg-white px-3.5 py-2 text-xs font-medium text-red-800 hover:bg-red-50 cursor-pointer"
                  >
                    <Trash2 size={14} />
                    Remove Submitted Recipe
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
