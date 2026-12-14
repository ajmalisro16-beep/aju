export interface ChefData {
  id: string;
  name: string;
  specialty: string;
  location: string;
  experienceYears: number;
}

export class Chef {
  public readonly id: string;
  public readonly name: string;
  public readonly specialty: string;
  public readonly location: string;
  public readonly experienceYears: number;

  constructor(data: ChefData) {
    const trimmedName = data.name.trim();
    if (!trimmedName) {
      throw new Error('Chef name is required.');
    }
    this.id = data.id;
    this.name = trimmedName;
    this.specialty = data.specialty.trim() || 'Seasonal Kitchen';
    this.location = data.location.trim() || 'Studio Kitchen';
    this.experienceYears = Math.max(0, Math.round(data.experienceYears));
  }

  public getByline(): string {
    return `${this.name} · ${this.specialty}`;
  }

  public getCredentials(): string {
    return this.experienceYears > 0
      ? `${this.experienceYears} yrs experience · ${this.location}`
      : this.location;
  }

  public toJSON(): ChefData {
    return {
      id: this.id,
      name: this.name,
      specialty: this.specialty,
      location: this.location,
      experienceYears: this.experienceYears,
    };
  }
}
