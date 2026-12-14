import {Chef, ChefData} from './Chef';
import {Ingredient, IngredientData} from './Ingredient';

export type RecipeSource = 'studio' | 'themealdb' | 'submitted';

export type FoodCardTheme =
  | 'herb-linen'
  | 'citrus-cream'
  | 'roast-espresso'
  | 'berry-compote'
  | 'olive-stone';

export interface TheMealDBRawMeal {
  idMeal: string;
  strMeal: string;
  strCategory: string | null;
  strArea: string | null;
  strInstructions: string | null;
  strMealThumb: string | null;
  strTags: string | null;
  strYoutube: string | null;
  [key: string]: string | null | undefined;
}

export interface RecipeData {
  id: string;
  title: string;
  description: string;
  category: string;
  cuisine: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  ingredients: IngredientData[];
  instructions: string[];
  chef: ChefData;
  imageUrl?: string;
  cardTheme: FoodCardTheme;
  source: RecipeSource;
  createdAt: string;
}

export interface RecipeFilterCriteria {
  query?: string;
  category?: string;
  source?: RecipeSource | 'all';
  maxPrepTime?: number;
}

const THEME_BY_CATEGORY: Record<string, FoodCardTheme> = {
  Seafood: 'olive-stone',
  Pasta: 'citrus-cream',
  Vegetarian: 'herb-linen',
  Dessert: 'berry-compote',
  Breakfast: 'citrus-cream',
  Beef: 'roast-espresso',
  Chicken: 'herb-linen',
  Bakery: 'citrus-cream',
};

export class Recipe {
  public readonly id: string;
  public readonly title: string;
  public readonly description: string;
  public readonly category: string;
  public readonly cuisine: string;
  public readonly prepTimeMinutes: number;
  public readonly cookTimeMinutes: number;
  public readonly servings: number;
  public readonly ingredients: Ingredient[];
  public readonly instructions: string[];
  public readonly chef: Chef;
  public readonly imageUrl?: string;
  public readonly cardTheme: FoodCardTheme;
  public readonly source: RecipeSource;
  public readonly createdAt: string;

  constructor(data: RecipeData) {
    if (!data.title.trim()) {
      throw new Error('Recipe title is required.');
    }
    if (data.prepTimeMinutes <= 0) {
      throw new Error('Prep time must be greater than zero minutes.');
    }

    this.id = data.id;
    this.title = data.title.trim();
    this.description = data.description.trim();
    this.category = data.category.trim() || 'Seasonal';
    this.cuisine = data.cuisine.trim() || 'International';
    this.prepTimeMinutes = Math.round(data.prepTimeMinutes);
    this.cookTimeMinutes = Math.max(0, Math.round(data.cookTimeMinutes));
    this.servings = Math.max(1, Math.round(data.servings));
    this.ingredients = data.ingredients.map((item) =>
      item instanceof Ingredient ? item : new Ingredient(item)
    );
    this.instructions = data.instructions.map((step) => step.trim()).filter(Boolean);
    this.chef = data.chef instanceof Chef ? data.chef : new Chef(data.chef);
    this.imageUrl = data.imageUrl;
    this.cardTheme = data.cardTheme;
    this.source = data.source;
    this.createdAt = data.createdAt;
  }

  public getTotalTimeMinutes(): number {
    return this.prepTimeMinutes + this.cookTimeMinutes;
  }

  public scaleIngredients(targetServings: number): Ingredient[] {
    const safeTarget = Math.max(1, targetServings);
    const factor = safeTarget / this.servings;
    return this.ingredients.map((ing) => ing.scale(factor));
  }

  public matchesFilter(criteria: RecipeFilterCriteria): boolean {
    if (criteria.source && criteria.source !== 'all' && this.source !== criteria.source) {
      return false;
    }

    if (
      criteria.category &&
      criteria.category !== 'All' &&
      this.category.toLowerCase() !== criteria.category.toLowerCase()
    ) {
      return false;
    }

    if (
      typeof criteria.maxPrepTime === 'number' &&
      criteria.maxPrepTime > 0 &&
      this.prepTimeMinutes > criteria.maxPrepTime
    ) {
      return false;
    }

    if (criteria.query && criteria.query.trim().length > 0) {
      const q = criteria.query.trim().toLowerCase();
      const inTitle = this.title.toLowerCase().includes(q);
      const inCuisine = this.cuisine.toLowerCase().includes(q);
      const inChef = this.chef.name.toLowerCase().includes(q);
      const inIngredients = this.ingredients.some((i) => i.name.toLowerCase().includes(q));
      return inTitle || inCuisine || inChef || inIngredients;
    }

    return true;
  }

  public static resolveThemeForCategory(category: string): FoodCardTheme {
    return THEME_BY_CATEGORY[category] ?? 'herb-linen';
  }

  public static fromTheMealDB(raw: TheMealDBRawMeal): Recipe {
    const ingredients: IngredientData[] = [];
    for (let i = 1; i <= 20; i++) {
      const ingName = raw[`strIngredient${i}`]?.trim();
      const measure = raw[`strMeasure${i}`]?.trim() ?? '';
      if (ingName) {
        const parsed = Ingredient.parseFromLine(`${measure} ${ingName}`.trim());
        ingredients.push({
          name: ingName,
          quantity: parsed.quantity,
          unit: parsed.unit || measure,
        });
      }
    }

    const rawSteps = (raw.strInstructions ?? '')
      .split(/\r?\n+/)
      .map((s) => s.replace(/^step\s*\d+[:.)]?\s*/i, '').trim())
      .filter((s) => s.length > 10);

    const category = raw.strCategory?.trim() || 'Main Course';
    const area = raw.strArea?.trim() || 'Global';
    // Deterministic realistic prep time derived from ingredient count
    const estimatedPrep = Math.min(75, Math.max(15, ingredients.length * 3 + 10));

    return new Recipe({
      id: `mealdb-${raw.idMeal}`,
      title: raw.strMeal,
      description: `Traditional ${area} ${category.toLowerCase()} preparation sourced live from TheMealDB archive.`,
      category,
      cuisine: area,
      prepTimeMinutes: estimatedPrep,
      cookTimeMinutes: 25,
      servings: 4,
      ingredients: ingredients.length > 0 ? ingredients : [{name: 'Chef pantry staples', quantity: 1, unit: 'set'}],
      instructions: rawSteps.length > 0 ? rawSteps : ['Prepare ingredients and cook according to traditional regional method.'],
      chef: {
        id: `chef-mealdb-${area.toLowerCase()}`,
        name: `${area} Culinary Guild`,
        specialty: `${area} Heritage Cuisine`,
        location: area,
        experienceYears: 12,
      },
      imageUrl: raw.strMealThumb ?? undefined,
      cardTheme: Recipe.resolveThemeForCategory(category),
      source: 'themealdb',
      createdAt: new Date().toISOString(),
    });
  }

  public toJSON(): RecipeData {
    return {
      id: this.id,
      title: this.title,
      description: this.description,
      category: this.category,
      cuisine: this.cuisine,
      prepTimeMinutes: this.prepTimeMinutes,
      cookTimeMinutes: this.cookTimeMinutes,
      servings: this.servings,
      ingredients: this.ingredients.map((i) => i.toJSON()),
      instructions: this.instructions,
      chef: this.chef.toJSON(),
      imageUrl: this.imageUrl,
      cardTheme: this.cardTheme,
      source: this.source,
      createdAt: this.createdAt,
    };
  }
}
