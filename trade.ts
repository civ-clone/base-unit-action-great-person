import Or from '@civ-clone/core-rule/Criteria/Or';
import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
  isNeighbouringTile,
} from '@civ-clone/core-unit/Rules/Action';
import {
  TreatyLevel,
  hasTreatyLevel,
} from '@civ-clone/base-diplomacy/lib/treatyLevel';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import GreatMerchant from '@civ-clone/core-great-person/GreatMerchant';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonTradeMission from './Rules/GreatPersonTradeMission';
import GreatPersonTraded from './Rules/GreatPersonTraded';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Tile from '@civ-clone/core-world/Tile';
import TradeMission from './TradeMission';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import { historyOf } from '@civ-clone/core-great-person/greatPeople';
import isBarbarian from '@civ-clone/base-civilization-barbarian/isBarbarian';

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
export const atPeace = (
  player: Player,
  other: Player,
  game: Pick<Game, 'interactions'>
): boolean =>
  hasTreatyLevel(
    { interactionRegistry: game.interactions },
    player,
    other,
    TreatyLevel.Peace
  );

/** What `city` made of the yield its history records, over the turns recorded: none with none. */
export const tradeMissionHistory = (
  city: City,
  game: Pick<Game, 'extension'>
): number =>
  historyOf(city, game).reduce(
    (total: number, value: number): number => total + value,
    0
  );

/**
 * How much gold `unit`'s trade mission to `city` brings: the first `GreatPersonTradeMission` answer that is a number,
 *  else `tradeMissionHistory`, in whole gold, and never less than none.
 */
export const tradeMissionAmount = (
  unit: Unit,
  city: City,
  game: Pick<TradeMissionGame, 'extension' | 'rules'>
): number => {
  const answer = game.rules
    .process(GreatPersonTradeMission, unit, city)
    .find(
      (amount: unknown): amount is number =>
        typeof amount === 'number' && Number.isFinite(amount)
    );

  return Math.max(0, Math.floor(answer ?? tradeMissionHistory(city, game)));
};

/**
 * The city on `to` that `unit` can send a trade mission to: one beside it, of another player who isn't a barbarian
 *  and is at peace with `unit`'s (`atPeace`), from land, with gold to bring, or with `within` the one it's in. `null`
 *  for any other.
 */
export const tradeCityFor = (
  unit: Unit,
  to: Tile,
  game: Pick<
    TradeMissionGame,
    'cities' | 'extension' | 'interactions' | 'rules'
  >,
  from: Tile = unit.tile(),
  { within = false }: Pick<TradeMissionOptions, 'within'> = {}
): City | null => {
  const city = game.cities.getByTile(to);

  return city !== null &&
    !city.destroyed() &&
    ((within && to === from) || (to.isNeighbourOf(from) && from.isLand())) &&
    city.player() !== unit.player() &&
    !isBarbarian(city.player()) &&
    atPeace(unit.player(), city.player(), game) &&
    tradeMissionAmount(unit, city, game) > 0
    ? city
    : null;
};

/** `player`'s treasury of `gold`, or of a kind of it, or `null`. */
export const treasuryOf = (
  player: Player,
  game: Pick<Game, 'playerTreasuries'>,
  gold: typeof Yield = Gold
): PlayerTreasury | null =>
  game.playerTreasuries
    .getByPlayer(player)
    .find(
      (treasury: PlayerTreasury): boolean =>
        treasury.yield() === gold ||
        Object.prototype.isPrototypeOf.call(gold, treasury.yield())
    ) ?? null;

/**
 * Adds the gold `unit`'s trade mission to `city` brings (`tradeMissionAmount`) to its player's treasury, and uses the
 *  unit up; then the `GreatPersonTraded` rules are processed. It sets up no trade route and gives no research. Asked
 *  again as it is done, so not for a unit gone, nor for a city that is no longer one it can trade with
 *  (`tradeCityFor`): taken, or its player now at war. Then nothing is done, and the unit waits. Returns the gold.
 */
export const tradeMissionFrom = (
  unit: Unit,
  city: City,
  game: TradeMissionGame,
  { gold = Gold, within }: TradeMissionOptions = {}
): number => {
  const treasury = treasuryOf(unit.player(), game, gold);

  if (
    unit.destroyed() ||
    treasury === null ||
    tradeCityFor(unit, city.tile(), game, unit.tile(), { within }) !== city
  ) {
    return 0;
  }

  const amount = tradeMissionAmount(unit, city, game);

  treasury.add(
    new (treasury.yield())(
      amount,
      'base-unit-action-great-person:trade-mission'
    )
  );

  unit.destroy();

  game.rules.process(GreatPersonTraded, unit, city, amount);

  return amount;
};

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
export const tradeMissionRules = (
  game: TradeMissionGame,
  {
    prefix = 'base-unit-action-great-person',
    kinds = [GreatMerchant],
    ...options
  }: TradeMissionRuleOptions = {}
): UnitActionRule[] => [
  new UnitActionRule(
    `${prefix}:unit/action/trade-mission`,
    options.within
      ? new Or(isNeighbouringTile, isCurrentTile)
      : isNeighbouringTile,
    hasMovesLeft,
    new Criterion((unit: Unit): boolean =>
      kinds.some((Kind): boolean => unit instanceof Kind)
    ),
    new Criterion(
      (unit: Unit, to: Tile, from: Tile): boolean =>
        tradeCityFor(unit, to, game, from, options) !== null
    ),
    new Effect(
      (unit: Unit, to: Tile, from: Tile): TradeMission =>
        new TradeMission(
          from,
          to,
          unit,
          game.cities.getByTile(to)!,
          game,
          options
        )
    )
  ),
];

/**
 * A `GreatPersonTradeMission` rule for what the rival's city made of its recorded yield over the turns recorded, the
 *  default, for a set's glue to name.
 */
export const tradeMissionFromHistory = (
  game: Pick<Game, 'extension'>,
  {
    prefix = 'base-unit-action-great-person',
  }: Pick<TradeMissionRuleOptions, 'prefix'> = {}
): GreatPersonTradeMission[] => [
  new GreatPersonTradeMission(
    `${prefix}:great-person/trade-mission/history`,
    new Effect((unit: Unit, city: City): number =>
      tradeMissionHistory(city, game)
    )
  ),
];
