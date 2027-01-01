import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonJoinedYield from './Rules/GreatPersonJoinedYield';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Unit from '@civ-clone/core-unit/Unit';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import Yield from '@civ-clone/core-yield/Yield';
/** What joining a city reads of a game. */
export type JoinGame = Pick<Game, 'cities' | 'extension' | 'rules'>;
/** The kinds that can join a city unless a game says otherwise, which one with a Prophet or a Spy does: all five, the General for the veterans it gives its city's new units. */
export declare const joiningKinds: (typeof GreatPerson)[];
/** The city `unit` would join: the one it stands in, if it is its player's. */
export declare const joinCityOf: (
  unit: Unit,
  game: Pick<Game, 'cities'>
) => City | null;
/**
 * `unit` joins `city`, the city it stands in, for good: it is counted in the city's saved record of its kind
 *  (core-great-person's `addJoined`) and used up, and then the `GreatPersonJoined` rules are processed. Not for a unit
 *  gone, or a city that isn't the one it stands in or isn't its player's: then nothing is done. Returns whether it
 *  joined.
 */
export declare const joinFrom: (
  unit: Unit,
  city: City,
  game: JoinGame
) => boolean;
/** Options for `joinRules`. */
export interface JoinRuleOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** The kinds that can join: `joiningKinds` without. */
  kinds?: (typeof GreatPerson)[];
}
/**
 * The order to join a city for good (`JoinAsGreatPerson`): offered to a great person of `kinds` on its own tile, with
 *  moves left, in one of its player's cities. What those joined add is `joinedYieldRules`', and what a General does
 *  `joinedGeneralRules`'.
 */
export declare const joinRules: (
  game: JoinGame,
  { prefix, kinds }?: JoinRuleOptions
) => UnitActionRule[];
/**
 * What the great people who have joined `city` add to its yields: each kind's `GreatPersonJoinedYield` answers, for as
 *  many of it as have joined, in the order of the kinds' names.
 */
export declare const joinedYields: (
  city: City,
  game: Pick<Game, 'extension' | 'rules'>
) => Yield[];
/**
 * The yields of the great people who have joined each city (`joinedYields`), as a plain city `Yield` rule, before any
 *  modifier, so the city's buildings multiply it as they do its specialists' output. They earn no great person points:
 *  only the glue's rules for specialists, Wonders and size do.
 */
export declare const joinedYieldRules: (
  game: Pick<Game, 'extension' | 'rules'>,
  { prefix }?: Pick<JoinRuleOptions, 'prefix'>
) => CityYield[];
/** A row of `joinedAsSpecialists`: a kind, the yield its specialist makes, and how much one specialist makes. */
export type JoinedSpecialist = [typeof GreatPerson, typeof Yield, number];
/**
 * `GreatPersonJoinedYield` rules giving as much as `specialists` (3 without) specialists of each kind make: `table`'s
 *  rows, each the set's own specialist's yield and output, so a Great Scientist who has joined adds three Scientists'
 *  research.
 */
export declare const joinedAsSpecialists: (
  table: JoinedSpecialist[],
  {
    prefix,
    specialists,
  }?: Pick<JoinRuleOptions, 'prefix'> & {
    specialists?: number | undefined;
  }
) => GreatPersonJoinedYield[];
/** Options for `joinedGeneralRules`. */
export interface JoinedGeneralOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** The set's veteran promotion, granted as its Barracks grant it. */
  Veteran: typeof Promotion;
  /** The kinds that give it: the Great General without. */
  kinds?: (typeof GreatPerson)[];
}
/** The first of `kinds` of which a great person has joined `city`, or `null`. */
export declare const joinedOf: (
  city: City,
  kinds: (typeof GreatPerson)[],
  game: Pick<Game, 'extension'>
) => typeof GreatPerson | null;
/**
 * A unit built in a city a General has joined starts as a veteran: `Veteran` granted through core-unit-promotion's
 *  `grantPromotion`, as a set's Barracks grant it (`building`), with the kind that joined as the source, so an add-on
 *  such as Promotions can give something in its place (experience to the next level). Only a unit that can attack
 *  (not a Settler, a Diplomat or a Caravan), and with a city (not a great person, nor a unit given by an event).
 *  After the set's own rules (`Low`), so one its Barracks have made a veteran already isn't made one twice.
 */
export declare const joinedGeneralRules: (
  game: Pick<Game, 'extension' | 'rules' | 'unitImprovements'>,
  { prefix, Veteran, kinds }: JoinedGeneralOptions
) => UnitCreated[];
