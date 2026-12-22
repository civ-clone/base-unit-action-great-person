import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonHurry from './Rules/GreatPersonHurry';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
/** What a great person's hurrying reads of a game. */
export type HurryGame = Pick<Game, 'cities' | 'cityBuilds' | 'rules'>;
/** Options for `HurryBuild`. */
export interface HurryOptions {
  /** The yield its shields are added as: base-terrain-yield-production's `Production` without. */
  production?: typeof Yield;
}
/** What is left to build in `city`: none while it builds nothing. */
export declare const leftToBuild: (
  city: City,
  game: Pick<Game, 'cityBuilds'>
) => number;
/** The city `unit` stands in, if it is its player's: the only one it can hurry. */
export declare const hurryCityOf: (
  unit: Unit,
  game: Pick<Game, 'cities'>
) => City | null;
/**
 * How many shields `unit` adds to what `city` is building: the first `GreatPersonHurry` answer that is a number, else
 *  what is left, and never more than what is left (`leftToBuild`), nor less than none.
 */
export declare const hurryAmount: (
  unit: Unit,
  city: City,
  game: Pick<HurryGame, 'cityBuilds' | 'rules'>
) => number;
/**
 * What `unit` would add to `city`'s build were there no less than that left: the first `GreatPersonHurry` answer that
 *  is a number, never less than none, or `null` with none (when it adds whatever is left). For a computer player
 *  weighing a small build against the great person's worth.
 */
export declare const fullHurry: (
  unit: Unit,
  city: City,
  game: Pick<HurryGame, 'rules'>
) => number | null;
/**
 * Adds `unit`'s shields (`hurryAmount`) to what `city` is building, with `CityBuild#add`, as the Caravan's are, and
 *  uses the unit up; then the `GreatPersonHurried` rules are processed. Not for a unit gone, a city that isn't the one
 *  it stands in or isn't its player's, nor while the city builds nothing or has nothing left to build: then nothing is
 *  done, and the unit waits. Nothing else is special: changing what is built afterwards keeps the shields or not as
 *  the set's own rules have it, and several great people can hurry the same build. Returns the shields added.
 */
export declare const hurryFrom: (
  unit: Unit,
  city: City,
  game: HurryGame,
  { production }?: HurryOptions
) => number;
/** Options for `hurryRules`. */
export interface HurryRuleOptions extends HurryOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** The kinds that hurry: the Great Engineer without. */
  kinds?: (typeof GreatPerson)[];
}
/**
 * The order to hurry a build: offered to a great person of `kinds` on its own tile, with moves left, in one of its
 *  player's cities that is building something with something left to build.
 */
export declare const hurryRules: (
  game: HurryGame,
  { prefix, kinds, ...options }?: HurryRuleOptions
) => UnitActionRule[];
/** A `GreatPersonHurry` rule for what is left to build, the default, for a set's glue to name. */
export declare const hurryWhatIsLeft: (
  game: Pick<Game, 'cityBuilds'>,
  { prefix }?: Pick<HurryRuleOptions, 'prefix'>
) => GreatPersonHurry[];
/**
 * A `GreatPersonHurry` rule for `base` shields and `perSize` more for each of the city's size, as Civilization V's
 *  Great Engineer has (300 + 30 × size there): never more than what is left, as every answer.
 */
export declare const hurryBySize: (
  game: Pick<Game, 'cityGrowth'>,
  {
    prefix,
    base,
    perSize,
  }: Pick<HurryRuleOptions, 'prefix'> & {
    base: number;
    perSize: number;
  }
) => GreatPersonHurry[];
