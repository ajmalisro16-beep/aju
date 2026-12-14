import {Recipe, TheMealDBRawMeal} from '../models/Recipe';

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

interface TheMealDBSearchResponse {
  meals: TheMealDBRawMeal[] | null;
}

export async function fetchTheMealDBBySearch(
  query: string,
  signal?: AbortSignal
): Promise<Recipe[]> {
  const safeQuery = encodeURIComponent(query.trim() || 'pasta');
  const response = await fetch(`${BASE_URL}/search.php?s=${safeQuery}`, {signal});
  if (!response.ok) {
    throw new Error(`TheMealDB responded with status ${response.status}`);
  }
  const data = (await response.json()) as TheMealDBSearchResponse;
  if (!data.meals || data.meals.length === 0) {
    return [];
  }
  return data.meals.slice(0, 8).map((meal) => Recipe.fromTheMealDB(meal));
}

export async function fetchTheMealDBRandomBatch(
  count = 4,
  signal?: AbortSignal
): Promise<Recipe[]> {
  const requests = Array.from({length: count}, () =>
    fetch(`${BASE_URL}/random.php`, {signal}).then(async (res) => {
      if (!res.ok) {
        throw new Error(`TheMealDB request failed (${res.status})`);
      }
      return (await res.json()) as TheMealDBSearchResponse;
    })
  );

  const results = await Promise.all(requests);
  const seenIds = new Set<string>();
  const recipes: Recipe[] = [];

  for (const res of results) {
    const meal = res.meals?.[0];
    if (meal && !seenIds.has(meal.idMeal)) {
      seenIds.add(meal.idMeal);
      recipes.push(Recipe.fromTheMealDB(meal));
    }
  }

  return recipes;
}
