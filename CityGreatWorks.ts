import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
import { defineExtension } from '@civ-clone/core-game/Extension';

/**
 * The great works made in a city for good (`CreateGreatWork`), how many. They are no units: what each adds is the
 *  glue's, through `GreatWorkYield`. The record stays with the city, so a city that changes hands keeps them for its new
 *  player, and goes when the city is destroyed.
 */
export class CityGreatWorks extends DataObject {
  private _city: City;
  private _count: number = 0;

  constructor(city: City) {
    super();

    this._city = city;

    this.addKey('city', 'count');
  }

  /** One more great work has been made. */
  add(): void {
    this._count += 1;
  }

  city(): City {
    return this._city;
  }

  count(): number {
    return this._count;
  }
}

export class CityGreatWorksRegistry extends EntityRegistry<CityGreatWorks> {
  // A record's city never changes, so nothing needs re-filing.
  private _byCity = this.index((works: CityGreatWorks): City => works.city());

  constructor() {
    super(CityGreatWorks);
  }

  /** The city's record, if a great work has been made there: reading never makes one. */
  getByCity(city: City): CityGreatWorks | null {
    return this._byCity.get(city)[0] ?? null;
  }

  /** How many great works have been made in `city`. */
  count(city: City): number {
    return this.getByCity(city)?.count() ?? 0;
  }

  /** The city's record, made the first time it is asked for: only to add to it, as one made is saved. */
  forCity(city: City): CityGreatWorks {
    const existing = this.getByCity(city);

    if (existing !== null) {
      return existing;
    }

    const works = new CityGreatWorks(city);

    this.register(works);

    return works;
  }

  /** Forgets the city's record, as when the city is destroyed. */
  forget(city: City): void {
    const works = this.getByCity(city);

    if (works !== null) {
      this.unregister(works);
    }
  }
}

/** Each city's great works, saved with the game. */
export const cityGreatWorks = defineExtension(
  'base-unit-action-great-person:great-works',
  {
    create: () => new CityGreatWorksRegistry(),
    disposition: 'state',
  }
);

export default CityGreatWorks;
