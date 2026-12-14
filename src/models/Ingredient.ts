export interface IngredientData {
  name: string;
  quantity: number | null;
  unit: string;
  notes?: string;
}

export class Ingredient {
  public readonly name: string;
  public readonly quantity: number | null;
  public readonly unit: string;
  public readonly notes?: string;

  constructor(data: IngredientData) {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      throw new Error('Ingredient name cannot be empty.');
    }
    this.name = trimmedName;
    this.quantity = data.quantity !== null && Number.isFinite(data.quantity) && data.quantity > 0 ? data.quantity : null;
    this.unit = data.unit.trim();
    this.notes = data.notes?.trim() || undefined;
  }

  public scale(factor: number): Ingredient {
    if (!Number.isFinite(factor) || factor <= 0) {
      return this;
    }
    return new Ingredient({
      name: this.name,
      quantity: this.quantity !== null ? Math.round(this.quantity * factor * 100) / 100 : null,
      unit: this.unit,
      notes: this.notes,
    });
  }

  public format(): string {
    const qtyStr =
      this.quantity !== null
        ? Number.isInteger(this.quantity)
          ? String(this.quantity)
          : this.quantity.toFixed(2).replace(/\.?0+$/, '')
        : '';
    const measure = [qtyStr, this.unit].filter(Boolean).join(' ');
    const base = measure ? `${measure} ${this.name}` : this.name;
    return this.notes ? `${base} (${this.notes})` : base;
  }

  public static parseFromLine(line: string): Ingredient {
    const cleaned = line.trim();
    const match = cleaned.match(
      /^(\d+(?:\.\d+)?|\d+\/\d+)?\s*(cups?|tbsp|tsp|g|kg|ml|l|oz|lb|cloves?|slices?|sprigs?|pinch|pieces?|bunches?|cans?)?\s*(.+)$/i
    );

    if (!match) {
      return new Ingredient({name: cleaned, quantity: null, unit: ''});
    }

    const rawQty = match[1];
    let quantity: number | null = null;
    if (rawQty) {
      if (rawQty.includes('/')) {
        const [num, den] = rawQty.split('/').map(Number);
        if (den && !Number.isNaN(num) && !Number.isNaN(den)) {
          quantity = num / den;
        }
      } else {
        quantity = parseFloat(rawQty);
      }
    }

    const unit = match[2] ?? '';
    const name = match[3] || cleaned;
    return new Ingredient({name, quantity, unit});
  }

  public toJSON(): IngredientData {
    return {
      name: this.name,
      quantity: this.quantity,
      unit: this.unit,
      notes: this.notes,
    };
  }
}
