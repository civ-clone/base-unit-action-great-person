import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import City from '@civ-clone/core-city/City';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonTradeMission from './Rules/GreatPersonTradeMission';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
/** What a great person's trade mission reads of a game. */
export type TradeMissionGame = Pick<
  Game,
  'cities' | 'extension' | 'interactions' | 'playerTreasuries' | 'rules'
>;
/** Options for `TradeMission`. */
export interface TradeMissionOptions {
  /** The treasury its gold goes to, by its yield: base-city-yield-gold's `Gold`, or a kind of it, without. */
  gold?: typeof Yield;
  /** Whether one in the city itself can trade with it, as in Civilization IV, as well as one beside it: no without. */
  within?: boolean;
}
/**
 * Whether `player` and `other` are at peace, allies included, as the diplomacy packages have it
 *  (`hasTreatyLevel(…, TreatyLevel.Peace)`): not at war, and not under a ceasefire alone.
 */
export declare const atPeace: (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions'>
) => boolean;
/** What `city` made of the yield its history records, over the turns recorded: none with none. */
export declare const tradeMissionHistory: (
  city: City,
  game: Pick<Game, 'extension'>
) => number;
/**
 * How much gold `unit`'s trade mission to `city` brings: the first `GreatPersonTradeMission` answer that is a number,
 *  else `tradeMissionHistory`, in whole gold, and never less than none.
 */
export declare const tradeMissionAmount: (
  unit: Unit,
  city: City,
  game: Pick<TradeMissionGame, 'extension' | 'rules'>
) => number;
/**
 * The city on `to` that `unit` can send a trade mission to: one beside it, of another player who isn't a barbarian
 *  and is at peace with `unit`'s (`atPeace`), from land, with gold to bring, or with `within` the one it's in. `null`
 *  for any other.
 */
export declare const tradeCityFor: (
  unit: Unit,
  to: Tile,
  game: Pick<
    TradeMissionGame,
    'cities' | 'extension' | 'interactions' | 'rules'
  >,
  from?: Tile,
  { within }?: Pick<TradeMissionOptions, 'within'>
) => City | null;
/** `player`'s treasury of `gold`, or of a kind of it, or `null`. */
export declare const treasuryOf: (
  player: Player,
  game: Pick<Game, 'playerTreasuries'>,
  gold?: typeof Yield
) => PlayerTreasury | null;
/**
 * Adds the gold `unit`'s trade mission to `city` brings (`tradeMissionAmount`) to its player's treasury, and uses the
 *  unit up; then the `GreatPersonTraded` rules are processed. It sets up no trade route and gives no research. Asked
 *  again as it is done, so not for a unit gone, nor for a city that is no longer one it can trade with
 *  (`tradeCityFor`): taken, or its player now at war. Then nothing is done, and the unit waits. Returns the gold.
 */
export declare const tradeMissionFrom: (
  unit: Unit,
  city: City,
  game: TradeMissionGame,
  { gold, within }?: TradeMissionOptions
) => number;
/** Options for `tradeMissionRules`. */
export interface TradeMissionRuleOptions extends TradeMissionOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** The kinds that go on trade missions: the Great Merchant without. */
  kinds?: (typeof GreatPerson)[];
}
/**
 * The order to go on a trade mission: offered to a great person of `kinds` with moves left, towards a city beside it
 *  that it can trade with (`tradeCityFor`), as a Caravan is offered a trade route, so it never enters the city. With
 *  `within`, one that did is offered it there.
 */
export declare const tradeMissionRules: (
  game: TradeMissionGame,
  { prefix, kinds, ...options }?: TradeMissionRuleOptions
) => UnitActionRule[];
/**
 * A `GreatPersonTradeMission` rule for what the rival's city made of its recorded yield over the turns recorded, the
 *  default, for a set's glue to name.
 */
export declare const tradeMissionFromHistory: (
  game: Pick<Game, 'extension'>,
  { prefix }?: Pick<TradeMissionRuleOptions, 'prefix'>
) => GreatPersonTradeMission[];
