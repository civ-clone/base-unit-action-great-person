import City from '@civ-clone/core-city/City';
import { DataObject } from '@civ-clone/core-data-object/DataObject';
import { EntityRegistry } from '@civ-clone/core-registry/EntityRegistry';
/**
 * The great works made in a city for good (`CreateGreatWork`), how many. They are no units: what each adds is the
 *  glue's, through `GreatWorkYield`. The record stays with the city, so a city that changes hands keeps them for its new
 *  player, and goes when the city is destroyed.
 */
export declare class CityGreatWorks extends DataObject {
  private _city;
  private _count;
  constructor(city: City);
  /** One more great work has been made. */
  add(): void;
  city(): City;
  count(): number;
}
export declare class CityGreatWorksRegistry extends EntityRegistry<CityGreatWorks> {
  private _byCity;
  constructor();
  /** The city's record, if a great work has been made there: reading never makes one. */
  getByCity(city: City): CityGreatWorks | null;
  /** How many great works have been made in `city`. */
  count(city: City): number;
  /** The city's record, made the first time it is asked for: only to add to it, as one made is saved. */
  forCity(city: City): CityGreatWorks;
  /** Forgets the city's record, as when the city is destroyed. */
  forget(city: City): void;
}
/** Each city's great works, saved with the game. */
export declare const cityGreatWorks: import('@civ-clone/core-game/Extension').Extension<CityGreatWorksRegistry>;
export default CityGreatWorks;
