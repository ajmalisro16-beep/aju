import {AlertCircle, CheckCircle2, RotateCcw, UtensilsCrossed} from 'lucide-react';
import {FormEvent, useMemo, useState} from 'react';
import {FoodCardTheme, Recipe} from '../models/Recipe';
import {
  RecipeFormValues,
  ValidationField,
  validateIngredientsText,
  validatePrepTime,
  validateRecipeForm,
  validateRecipeTitle,
} from '../utils/recipeValidation';

interface RecipeSubmissionFormProps {
  onAddRecipe: (recipe: Recipe) => void;
}

const INITIAL_VALUES: RecipeFormValues = {
  title: '',
  category: 'Vegetarian',
  cuisine: 'Mediterranean',
  prepTimeMinutes: '20',
  cookTimeMinutes: '15',
  servings: '4',
  chefName: '',
  chefSpecialty: 'Home Studio Kitchen',
  ingredientsText: '',
  instructionsText: '',
  description: '',
  cardTheme: 'herb-linen',
};

const THEME_OPTIONS: {value: FoodCardTheme; label: string; note: string}[] = [
  {value: 'herb-linen', label: 'Herb Linen', note: 'Subtle sage & parchment weave'},
  {value: 'citrus-cream', label: 'Citrus Cream', note: 'Warm saffron & cream tint'},
  {value: 'roast-espresso', label: 'Roast Espresso', note: 'Toasted cocoa & crema stone'},
  {value: 'berry-compote', label: 'Berry Compote', note: 'Muted orchard rose wash'},
  {value: 'olive-stone', label: 'Olive Stone', note: 'Coastal herb & limestone'},
];

const CATEGORIES = ['Breakfast', 'Pasta', 'Vegetarian', 'Seafood', 'Beef', 'Chicken', 'Dessert', 'Bakery'];

export function RecipeSubmissionForm({onAddRecipe}: RecipeSubmissionFormProps) {
  const [values, setValues] = useState<RecipeFormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Partial<Record<ValidationField, boolean>>>({});
  const [submittedAttempt, setSubmittedAttempt] = useState(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const validation = useMemo(() => validateRecipeForm(values), [values]);
  const liveTitleCheck = useMemo(() => validateRecipeTitle(values.title), [values.title]);
  const livePrepCheck = useMemo(() => validatePrepTime(values.prepTimeMinutes), [values.prepTimeMinutes]);
  const liveIngredientsCheck = useMemo(
    () => validateIngredientsText(values.ingredientsText),
    [values.ingredientsText]
  );

  const handleFieldChange = <K extends keyof RecipeFormValues>(field: K, value: RecipeFormValues[K]) => {
    setValues((prev) => ({...prev, [field]: value}));
    if (successBanner) setSuccessBanner(null);
  };

  const markTouched = (field: ValidationField) => {
    setTouched((prev) => ({...prev, [field]: true}));
  };

  const getFieldStateClass = (field: ValidationField): string => {
    const showState = submittedAttempt || touched[field];
    if (!showState) return '';
    return validation.errors[field] ? 'is-invalid' : 'is-valid';
  };

  const handleFillSample = () => {
    setValues({
      title: 'Roasted Cauliflower & Preserved Lemon Tahini Bowl',
      category: 'Vegetarian',
      cuisine: 'Levantine',
      prepTimeMinutes: '20',
      cookTimeMinutes: '25',
      servings: '4',
      chefName: 'Nadia Haddad',
      chefSpecialty: 'Seasonal Grains & Herbs',
      description:
        'Caramelized cauliflower florets tossed with smoked cumin, whisked lemon tahini dressing, toasted pine nuts, and parsley.',
      ingredientsText:
        '1 head cauliflower, cut into florets\n3 tbsp extra-virgin olive oil\n0.5 cup sesame tahini\n1 tbsp preserved lemon rind, minced\n2 cloves garlic, grated\n0.25 cup toasted pine nuts',
      instructionsText:
        'Toss cauliflower florets with olive oil, cumin, and sea salt, then roast at 220C for 25 minutes until charred on the edges.\nWhisk tahini with lemon juice, cold water, garlic, and minced preserved lemon until velvety.\nSpread tahini sauce across a wide platter, top with warm roasted cauliflower, pine nuts, and fresh herbs.',
      cardTheme: 'olive-stone',
    });
    setTouched({
      title: true,
      prepTimeMinutes: true,
      ingredientsText: true,
      chefName: true,
      instructionsText: true,
    });
    setSuccessBanner(null);
  };

  const handleReset = () => {
    setValues(INITIAL_VALUES);
    setTouched({});
    setSubmittedAttempt(false);
    setSuccessBanner(null);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmittedAttempt(true);

    if (!validation.isFormValid) {
      return;
    }

    const newRecipe = new Recipe({
      id: `submitted-${Date.now()}`,
      title: values.title.trim(),
      description:
        values.description.trim() ||
        `Freshly submitted ${values.cuisine} ${values.category.toLowerCase()} recipe prepared in ${values.prepTimeMinutes} minutes.`,
      category: values.category,
      cuisine: values.cuisine.trim(),
      prepTimeMinutes: Number(values.prepTimeMinutes),
      cookTimeMinutes: Number(values.cookTimeMinutes || '0'),
      servings: Number(values.servings),
      ingredients: validation.parsedIngredients.map((i) => i.toJSON()),
      instructions: validation.parsedInstructions,
      chef: {
        id: `chef-${Date.now()}`,
        name: values.chefName.trim(),
        specialty: values.chefSpecialty.trim() || 'Community Contributor',
        location: 'Community Kitchen',
        experienceYears: 4,
      },
      cardTheme: values.cardTheme,
      source: 'submitted',
      createdAt: new Date().toISOString(),
    });

    onAddRecipe(newRecipe);
    setSuccessBanner(`"${newRecipe.title}" validated and added to the live gallery.`);
    setValues(INITIAL_VALUES);
    setTouched({});
    setSubmittedAttempt(false);
  };

  return (
    <section
      id="submit-recipe"
      className="border-t border-stone-900/10 bg-[#F2EEE6]/55 py-16 lg:py-20"
      aria-labelledby="submit-recipe-heading"
    >
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#1F4D3A]">
              HTML5 &amp; Bootstrap Submission Studio
            </p>
            <h2
              id="submit-recipe-heading"
              className="font-display mb-2 text-3xl font-semibold text-[#1A1917]"
              style={{textWrap: 'balance'}}
            >
              Submit a Tested Recipe to the Archive
            </h2>
            <p className="mb-0 text-sm leading-relaxed text-[#57534E]">
              Built on Bootstrap 5 responsive grid columns with live JavaScript validation for recipe title, parsed{' '}
              <code className="font-mono text-xs text-[#1A1917]">Ingredient</code> lines, and preparation time.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleFillSample}
              className="rounded-lg border border-stone-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-[#1A1917] hover:bg-[#FAF8F4] cursor-pointer whitespace-nowrap"
            >
              Load Sample Entry
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset form"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-900/15 bg-white px-3.5 py-2 text-xs font-medium text-[#57534E] hover:text-[#1A1917] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw size={13} />
              Reset
            </button>
          </div>
        </div>

        {successBanner && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl border border-[#1F4D3A]/25 bg-[#1F4D3A]/8 px-4 py-3 text-sm font-medium text-[#1F4D3A]"
          >
            <CheckCircle2 size={18} className="shrink-0" />
            <span>{successBanner}</span>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Bootstrap 5 Responsive Form */}
          <div className="lg:col-span-8 rounded-2xl border border-stone-900/10 bg-white p-6 md:p-8 shadow-sm">
            <form
              noValidate
              onSubmit={handleSubmit}
              className="larder-bootstrap-form container-fluid px-0"
              aria-label="Recipe submission form"
            >
              <div className="row g-3">
                {/* Title */}
                <div className="col-12">
                  <label htmlFor="recipeTitle" className="form-label">
                    Recipe Title <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="recipeTitle"
                    name="title"
                    type="text"
                    required
                    minLength={3}
                    maxLength={80}
                    placeholder="e.g., Charred Leek & White Bean Ragout"
                    value={values.title}
                    onChange={(e) => handleFieldChange('title', e.target.value)}
                    onBlur={() => markTouched('title')}
                    className={`form-control ${getFieldStateClass('title')}`}
                  />
                  {(submittedAttempt || touched.title) && (
                    <div className={liveTitleCheck.isValid ? 'valid-feedback d-flex align-items-center gap-1' : 'invalid-feedback d-flex align-items-center gap-1'}>
                      {liveTitleCheck.isValid ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                      <span>{liveTitleCheck.message}</span>
                    </div>
                  )}
                </div>

                {/* Category, Cuisine, Card Theme */}
                <div className="col-12 col-md-4">
                  <label htmlFor="recipeCategory" className="form-label">
                    Category <span className="text-red-700">*</span>
                  </label>
                  <select
                    id="recipeCategory"
                    name="category"
                    required
                    value={values.category}
                    onChange={(e) => handleFieldChange('category', e.target.value)}
                    className="form-select"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="col-12 col-md-4">
                  <label htmlFor="recipeCuisine" className="form-label">
                    Cuisine <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="recipeCuisine"
                    name="cuisine"
                    type="text"
                    required
                    placeholder="Italian, Japanese..."
                    value={values.cuisine}
                    onChange={(e) => handleFieldChange('cuisine', e.target.value)}
                    onBlur={() => markTouched('cuisine')}
                    className={`form-control ${getFieldStateClass('cuisine')}`}
                  />
                  {(submittedAttempt || touched.cuisine) && validation.errors.cuisine && (
                    <div className="invalid-feedback d-block">{validation.errors.cuisine}</div>
                  )}
                </div>

                <div className="col-12 col-md-4">
                  <label htmlFor="cardTheme" className="form-label">
                    Card Background Theme
                  </label>
                  <select
                    id="cardTheme"
                    name="cardTheme"
                    value={values.cardTheme}
                    onChange={(e) => handleFieldChange('cardTheme', e.target.value as FoodCardTheme)}
                    className="form-select"
                  >
                    {THEME_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Prep Time, Cook Time, Servings */}
                <div className="col-12 col-sm-4">
                  <label htmlFor="prepTimeMinutes" className="form-label">
                    Prep Time (min) <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="prepTimeMinutes"
                    name="prepTimeMinutes"
                    type="number"
                    min={1}
                    max={720}
                    required
                    value={values.prepTimeMinutes}
                    onChange={(e) => handleFieldChange('prepTimeMinutes', e.target.value)}
                    onBlur={() => markTouched('prepTimeMinutes')}
                    className={`form-control tabular-nums ${getFieldStateClass('prepTimeMinutes')}`}
                  />
                  {(submittedAttempt || touched.prepTimeMinutes) && (
                    <div className={livePrepCheck.isValid ? 'valid-feedback d-flex align-items-center gap-1' : 'invalid-feedback d-flex align-items-center gap-1'}>
                      {livePrepCheck.isValid ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                      <span>{livePrepCheck.message}</span>
                    </div>
                  )}
                </div>

                <div className="col-12 col-sm-4">
                  <label htmlFor="cookTimeMinutes" className="form-label">
                    Cook Time (min)
                  </label>
                  <input
                    id="cookTimeMinutes"
                    name="cookTimeMinutes"
                    type="number"
                    min={0}
                    max={1440}
                    value={values.cookTimeMinutes}
                    onChange={(e) => handleFieldChange('cookTimeMinutes', e.target.value)}
                    className="form-control tabular-nums"
                  />
                </div>

                <div className="col-12 col-sm-4">
                  <label htmlFor="servings" className="form-label">
                    Servings <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="servings"
                    name="servings"
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={values.servings}
                    onChange={(e) => handleFieldChange('servings', e.target.value)}
                    onBlur={() => markTouched('servings')}
                    className={`form-control tabular-nums ${getFieldStateClass('servings')}`}
                  />
                  {(submittedAttempt || touched.servings) && validation.errors.servings && (
                    <div className="invalid-feedback d-block">{validation.errors.servings}</div>
                  )}
                </div>

                {/* Chef Name & Specialty */}
                <div className="col-12 col-md-6">
                  <label htmlFor="chefName" className="form-label">
                    Chef / Author Name <span className="text-red-700">*</span>
                  </label>
                  <input
                    id="chefName"
                    name="chefName"
                    type="text"
                    required
                    placeholder="e.g., Chef Elena Rossi"
                    value={values.chefName}
                    onChange={(e) => handleFieldChange('chefName', e.target.value)}
                    onBlur={() => markTouched('chefName')}
                    className={`form-control ${getFieldStateClass('chefName')}`}
                  />
                  {(submittedAttempt || touched.chefName) && validation.errors.chefName && (
                    <div className="invalid-feedback d-block">{validation.errors.chefName}</div>
                  )}
                </div>

                <div className="col-12 col-md-6">
                  <label htmlFor="chefSpecialty" className="form-label">
                    Chef Specialty
                  </label>
                  <input
                    id="chefSpecialty"
                    name="chefSpecialty"
                    type="text"
                    placeholder="e.g., Wood-Fired Baking"
                    value={values.chefSpecialty}
                    onChange={(e) => handleFieldChange('chefSpecialty', e.target.value)}
                    className="form-control"
                  />
                </div>

                {/* Short Editorial Description */}
                <div className="col-12">
                  <label htmlFor="recipeDescription" className="form-label">
                    Short Editorial Note
                  </label>
                  <input
                    id="recipeDescription"
                    name="description"
                    type="text"
                    maxLength={180}
                    placeholder="A one-sentence tasting note for the gallery card"
                    value={values.description}
                    onChange={(e) => handleFieldChange('description', e.target.value)}
                    className="form-control"
                  />
                </div>

                {/* Ingredients */}
                <div className="col-12">
                  <label htmlFor="ingredientsText" className="form-label">
                    Ingredients (one per line: quantity unit name) <span className="text-red-700">*</span>
                  </label>
                  <textarea
                    id="ingredientsText"
                    name="ingredientsText"
                    rows={4}
                    required
                    placeholder={'250 g Arborio rice\n2 tbsp cultured butter\n1 pinch saffron threads'}
                    value={values.ingredientsText}
                    onChange={(e) => handleFieldChange('ingredientsText', e.target.value)}
                    onBlur={() => markTouched('ingredientsText')}
                    className={`form-control font-mono text-sm ${getFieldStateClass('ingredientsText')}`}
                  />
                  {(submittedAttempt || touched.ingredientsText) && (
                    <div
                      className={
                        liveIngredientsCheck.result.isValid
                          ? 'valid-feedback d-flex align-items-center gap-1'
                          : 'invalid-feedback d-flex align-items-center gap-1'
                      }
                    >
                      {liveIngredientsCheck.result.isValid ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <AlertCircle size={14} />
                      )}
                      <span>{liveIngredientsCheck.result.message}</span>
                    </div>
                  )}
                </div>

                {/* Instructions */}
                <div className="col-12">
                  <label htmlFor="instructionsText" className="form-label">
                    Preparation Steps (one step per line) <span className="text-red-700">*</span>
                  </label>
                  <textarea
                    id="instructionsText"
                    name="instructionsText"
                    rows={3}
                    required
                    placeholder={'Toast rice gently in olive oil until translucent.\nAdd warm saffron stock one ladle at a time.'}
                    value={values.instructionsText}
                    onChange={(e) => handleFieldChange('instructionsText', e.target.value)}
                    onBlur={() => markTouched('instructionsText')}
                    className={`form-control ${getFieldStateClass('instructionsText')}`}
                  />
                  {(submittedAttempt || touched.instructionsText) && validation.errors.instructionsText && (
                    <div className="invalid-feedback d-block">{validation.errors.instructionsText}</div>
                  )}
                </div>

                <div className="col-12 pt-2 d-flex flex-wrap align-items-center justify-content-between gap-3">
                  <span className="text-xs text-[#57534E]">
                    Saved locally in your browser via TypeScript <code className="font-mono">Recipe</code> serialization.
                  </span>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#1F4D3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173A2B] border-0 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    Publish to Gallery
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Live Card Surface Preview + Parsed Ingredient Inspector */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[#57534E]">
                Live Card Surface Preview
              </p>
              <div className="recipe-card" data-theme={values.cardTheme}>
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFECE4] via-[#E6E0D4] to-[#DCD4C6] p-5 text-center">
                  <UtensilsCrossed size={24} className="text-[#57534E]" />
                  <span className="font-display text-sm font-medium text-[#1A1917]">
                    {values.title.trim() || 'Your Recipe Title'}
                  </span>
                  <span className="text-xs text-[#57534E]">
                    {THEME_OPTIONS.find((t) => t.value === values.cardTheme)?.note}
                  </span>
                </div>
                <div className="p-5">
                  <div className="mb-1.5 text-xs font-medium text-[#57534E] tabular-nums">
                    {values.category} · {values.cuisine || 'Cuisine'} ·{' '}
                    {(Number(values.prepTimeMinutes) || 0) + (Number(values.cookTimeMinutes) || 0)} min
                  </div>
                  <h3 className="font-display mb-2 text-lg font-semibold text-[#1A1917]">
                    {values.title.trim() || 'Untitled Kitchen Study'}
                  </h3>
                  <p className="mb-3 text-xs leading-relaxed text-[#57534E]">
                    {values.description.trim() || 'Your short tasting note will appear here in the CSS Grid gallery.'}
                  </p>
                  <div className="border-t border-stone-900/10 pt-3 text-xs text-[#57534E]">
                    <span className="font-medium text-[#1A1917]">
                      {values.chefName.trim() || 'Chef Name'}
                    </span>{' '}
                    · Submitted
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-stone-900/10 bg-white p-5">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#57534E]">
                Live Ingredient Parser
              </p>
              {liveIngredientsCheck.parsed.length > 0 ? (
                <ul className="m-0 list-none space-y-1.5 p-0 font-mono text-xs text-[#1A1917] tabular-nums">
                  {liveIngredientsCheck.parsed.map((item, idx) => (
                    <li key={idx} className="flex justify-between gap-2 border-b border-stone-900/5 pb-1">
                      <span className="truncate">{item.name}</span>
                      <span className="text-[#1F4D3A] shrink-0">
                        {item.quantity ?? '—'} {item.unit}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mb-0 text-xs text-[#78716C]">
                  Enter at least 2 ingredient lines to preview TypeScript <code className="font-mono">Ingredient</code> parsing.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
