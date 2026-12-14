import {Ingredient} from '../models/Ingredient';
import {FoodCardTheme} from '../models/Recipe';

export interface RecipeFormValues {
  title: string;
  category: string;
  cuisine: string;
  prepTimeMinutes: string;
  cookTimeMinutes: string;
  servings: string;
  chefName: string;
  chefSpecialty: string;
  ingredientsText: string;
  instructionsText: string;
  description: string;
  cardTheme: FoodCardTheme;
}

export type ValidationField =
  | 'title'
  | 'category'
  | 'cuisine'
  | 'prepTimeMinutes'
  | 'cookTimeMinutes'
  | 'servings'
  | 'chefName'
  | 'ingredientsText'
  | 'instructionsText';

export interface FieldValidationResult {
  isValid: boolean;
  message: string;
}

export type RecipeFormErrors = Partial<Record<ValidationField, string>>;

export interface RecipeValidationSummary {
  isFormValid: boolean;
  errors: RecipeFormErrors;
  parsedIngredients: Ingredient[];
  parsedInstructions: string[];
}

export function validateRecipeTitle(title: string): FieldValidationResult {
  const trimmed = title.trim();
  if (!trimmed) {
    return {isValid: false, message: 'Please enter a descriptive recipe title.'};
  }
  if (trimmed.length < 3) {
    return {isValid: false, message: 'Title must be at least 3 characters long.'};
  }
  if (trimmed.length > 80) {
    return {isValid: false, message: 'Title cannot exceed 80 characters.'};
  }
  if (!/[a-zA-Z]/.test(trimmed)) {
    return {isValid: false, message: 'Title must contain alphabetic characters.'};
  }
  return {isValid: true, message: 'Looks concise and appetizing.'};
}

export function validatePrepTime(prepTimeRaw: string): FieldValidationResult {
  const trimmed = prepTimeRaw.trim();
  if (!trimmed) {
    return {isValid: false, message: 'Prep time in minutes is required.'};
  }
  const value = Number(trimmed);
  if (!Number.isFinite(value) || !Number.isInteger(value)) {
    return {isValid: false, message: 'Prep time must be a whole number of minutes.'};
  }
  if (value < 1 || value > 720) {
    return {isValid: false, message: 'Enter a realistic prep time between 1 and 720 minutes.'};
  }
  return {isValid: true, message: 'Valid preparation window.'};
}

export function validateIngredientsText(rawText: string): {
  result: FieldValidationResult;
  parsed: Ingredient[];
} {
  const lines = rawText
    .split(/\r?\n|,/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return {
      result: {
        isValid: false,
        message: 'List at least 2 ingredients (one per line or comma-separated, e.g., "200 g Arborio rice").',
      },
      parsed: [],
    };
  }

  const parsed: Ingredient[] = [];
  for (const line of lines) {
    try {
      const item = Ingredient.parseFromLine(line);
      if (item.name.length < 2) {
        return {
          result: {
            isValid: false,
            message: `Ingredient "${line}" is too short. Include a clear ingredient name.`,
          },
          parsed: [],
        };
      }
      parsed.push(item);
    } catch {
      return {
        result: {
          isValid: false,
          message: `Could not parse ingredient "${line}".`,
        },
        parsed: [],
      };
    }
  }

  return {
    result: {
      isValid: true,
      message: `${parsed.length} ingredients parsed into Ingredient class instances.`,
    },
    parsed,
  };
}

export function validateRecipeForm(values: RecipeFormValues): RecipeValidationSummary {
  const errors: RecipeFormErrors = {};

  const titleCheck = validateRecipeTitle(values.title);
  if (!titleCheck.isValid) {
    errors.title = titleCheck.message;
  }

  if (!values.category.trim()) {
    errors.category = 'Select a recipe category.';
  }

  if (!values.cuisine.trim() || values.cuisine.trim().length < 2) {
    errors.cuisine = 'Specify a cuisine or culinary tradition.';
  }

  const prepCheck = validatePrepTime(values.prepTimeMinutes);
  if (!prepCheck.isValid) {
    errors.prepTimeMinutes = prepCheck.message;
  }

  const cookNum = Number(values.cookTimeMinutes || '0');
  if (!Number.isFinite(cookNum) || cookNum < 0 || cookNum > 1440) {
    errors.cookTimeMinutes = 'Cook time must be between 0 and 1440 minutes.';
  }

  const servingsNum = Number(values.servings);
  if (!Number.isFinite(servingsNum) || servingsNum < 1 || servingsNum > 50) {
    errors.servings = 'Servings must be between 1 and 50.';
  }

  if (!values.chefName.trim() || values.chefName.trim().length < 2) {
    errors.chefName = 'Provide the attributing chef or home cook name.';
  }

  const ingredientCheck = validateIngredientsText(values.ingredientsText);
  if (!ingredientCheck.result.isValid) {
    errors.ingredientsText = ingredientCheck.result.message;
  }

  const parsedInstructions = values.instructionsText
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 6);

  if (parsedInstructions.length < 1) {
    errors.instructionsText = 'Add at least 1 preparation step (6+ characters).';
  }

  return {
    isFormValid: Object.keys(errors).length === 0,
    errors,
    parsedIngredients: ingredientCheck.parsed,
    parsedInstructions,
  };
}
