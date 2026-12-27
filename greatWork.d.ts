import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatWorkYield from './Rules/GreatWorkYield';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
/** What making great works reads of a game. */
export type GreatWorkGame = Pick<Game, 'cities' | 'extension' | 'rules'>;
/** The city `unit` would make a great work in: the one it stands in, if it is its player's. */
export declare const greatWorkCityOf: (
  unit: Unit,
  game: Pick<Game, 'cities'>
) => City | null;
/** How many great works have been made in `city`. */
export declare const greatWorksIn: (
  city: City,
  game: Pick<Game, 'extension'>
) => number;
/**
 * `unit` makes a great work in `city`, the city it stands in, for good: it is counted in the city's saved record of
 *  great works and used up, and then the `GreatWorkCreated` rules are processed. Not for a unit gone, one that isn't a
 *  great person, or a city that isn't the one it stands in or isn't its player's: then nothing is done. Returns whether
 *  it made one.
 */
export declare const createGreatWorkFrom: (
  unit: Unit,
  city: City,
  game: GreatWorkGame
) => boolean;
/**
 * What the great works made in `city` add to its yields: the `GreatWorkYield` answers for as many as have been made.
 */
export declare const greatWorkYields: (
  city: City,
  game: Pick<Game, 'extension' | 'rules'>
) => Yield[];
/** Options for `registerGreatWorks`. */
export interface GreatWorkOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** The kinds that can make one: the Great Artist without. */
  kinds?: (typeof GreatPerson)[];
}
/**
 * Great works in `game`: the record's class, and the rules for the order to make one for good (`CreateGreatWork`),
 *  offered to a great person of `kinds` on its own tile, with moves left, in one of its player's cities; for what they
 *  add, as a plain city `Yield` rule before any modifier (`GreatWorkYield`, the glue's, such as `greatWorkYieldOf`);
 *  and for losing them with a city destroyed. A city that is taken keeps its great works. Importing this package
 *  registers nothing.
 */
export declare const registerGreatWorks: (
  game: GreatWorkGame & Pick<Game, 'classes'>,
  { prefix, kinds }?: GreatWorkOptions
) => void;
/** A `GreatWorkYield` rule giving `perWork` of `YieldType` for each great work made in a city. */
export declare const greatWorkYieldOf: (
  YieldType: typeof Yield,
  perWork: number,
  {
    prefix,
  }?: {
    prefix?: string | undefined;
  }
) => GreatWorkYield;
