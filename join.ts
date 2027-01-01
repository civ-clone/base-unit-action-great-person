import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import { addJoined, joinedTo } from '@civ-clone/core-great-person/greatPeople';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GreatArtist from '@civ-clone/core-great-person/GreatArtist';
import GreatEngineer from '@civ-clone/core-great-person/GreatEngineer';
import GreatGeneral from '@civ-clone/core-great-person/GreatGeneral';
import GreatMerchant from '@civ-clone/core-great-person/GreatMerchant';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonJoined from './Rules/GreatPersonJoined';
import GreatPersonJoinedYield from './Rules/GreatPersonJoinedYield';
import GreatScientist from '@civ-clone/core-great-person/GreatScientist';
import JoinAsGreatPerson from './JoinAsGreatPerson';
import Low from '@civ-clone/core-rule/Priorities/Low';
import Promotion from '@civ-clone/core-unit-promotion/Promotion';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import Yield from '@civ-clone/core-yield/Yield';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import { greatPersonKinds } from '@civ-clone/core-great-person/GreatPersonKinds';
import { joinedGreatPeople } from '@civ-clone/core-great-person/JoinedGreatPeople';
import { hurryCityOf } from './hurry';
import { typeNameOf } from '@civ-clone/core-data-object/DataObject';

/** What joining a city reads of a game. */
export type JoinGame = Pick<Game, 'cities' | 'extension' | 'rules'>;

/** The kinds that can join a city unless a game says otherwise, which one with a Prophet or a Spy does: all five, the General for the veterans it gives its city's new units. */
export const joiningKinds: (typeof GreatPerson)[] = [
  GreatScientist,
  GreatEngineer,
  GreatMerchant,
  GreatArtist,
  GreatGeneral,
];

/** The city `unit` would join: the one it stands in, if it is its player's. */
export const joinCityOf = (
  unit: Unit,
  game: Pick<Game, 'cities'>
): City | null => hurryCityOf(unit, game);

/**
 * `unit` joins `city`, the city it stands in, for good: it is counted in the city's saved record of its kind
 *  (core-great-person's `addJoined`) and used up, and then the `GreatPersonJoined` rules are processed. Not for a unit
 *  gone, or a city that isn't the one it stands in or isn't its player's: then nothing is done. Returns whether it
 *  joined.
 */
export const joinFrom = (unit: Unit, city: City, game: JoinGame): boolean => {
  if (
    unit.destroyed() ||
    !(unit instanceof GreatPerson) ||
    joinCityOf(unit, game) !== city
  ) {
    return false;
  }

  addJoined(city, unit.constructor as typeof GreatPerson, game);
  unit.destroy();
  game.rules.process(GreatPersonJoined, unit, city);

  return true;
};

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
export const joinRules = (
  game: JoinGame,
  {
    prefix = 'base-unit-action-great-person',
    kinds = joiningKinds,
  }: JoinRuleOptions = {}
): UnitActionRule[] => [
  new UnitActionRule(
    `${prefix}:unit/action/join-city`,
    hasMovesLeft,
    isCurrentTile,
    new Criterion((unit: Unit): boolean =>
      kinds.some((Kind): boolean => unit instanceof Kind)
    ),
    new Criterion((unit: Unit): boolean => joinCityOf(unit, game) !== null),
    new Effect(
      (unit: Unit, to: Tile, from: Tile): JoinAsGreatPerson =>
        new JoinAsGreatPerson(from, to, unit, joinCityOf(unit, game)!, game)
    )
  ),
];

/**
 * What the great people who have joined `city` add to its yields: each kind's `GreatPersonJoinedYield` answers, for as
 *  many of it as have joined, in the order of the kinds' names.
 */
export const joinedYields = (
  city: City,
  game: Pick<Game, 'extension' | 'rules'>
): Yield[] => {
  const known = game.extension(greatPersonKinds);

  return Object.entries(joinedTo(city, game)).flatMap(
    ([name, count]): Yield[] => {
      const Kind = known.named(name);

      if (Kind === null || count <= 0) {
        return [];
      }

      return game.rules
        .process(GreatPersonJoinedYield, city, Kind, count)
        .flat()
        .filter((answer: unknown): answer is Yield => answer instanceof Yield);
    }
  );
};

/**
 * The yields of the great people who have joined each city (`joinedYields`), as a plain city `Yield` rule, before any
 *  modifier, so the city's buildings multiply it as they do its specialists' output. They earn no great person points:
 *  only the glue's rules for specialists, Wonders and size do.
 */
export const joinedYieldRules = (
  game: Pick<Game, 'extension' | 'rules'>,
  {
    prefix = 'base-unit-action-great-person',
  }: Pick<JoinRuleOptions, 'prefix'> = {}
): CityYield[] => [
  new CityYield(
    `${prefix}:city/yield/joined-great-people`,
    // Asked of every city each time its yields are, so a lookup: only a city someone has joined has a record.
    new Criterion(
      (city: City): boolean =>
        game.extension(joinedGreatPeople).getByCity(city) !== null
    ),
    new Effect((city: City): Yield[] => joinedYields(city, game))
  ),
];

/** A row of `joinedAsSpecialists`: a kind, the yield its specialist makes, and how much one specialist makes. */
export type JoinedSpecialist = [typeof GreatPerson, typeof Yield, number];

/**
 * `GreatPersonJoinedYield` rules giving as much as `specialists` (3 without) specialists of each kind make: `table`'s
 *  rows, each the set's own specialist's yield and output, so a Great Scientist who has joined adds three Scientists'
 *  research.
 */
export const joinedAsSpecialists = (
  table: JoinedSpecialist[],
  {
    prefix = 'base-unit-action-great-person',
    specialists = 3,
  }: Pick<JoinRuleOptions, 'prefix'> & { specialists?: number } = {}
): GreatPersonJoinedYield[] =>
  table.map(
    ([Kind, YieldType, perSpecialist]): GreatPersonJoinedYield =>
      new GreatPersonJoinedYield(
        `${prefix}:great-person/joined-yield/${Kind.name}`,
        new Criterion(
          (city: City, Joined: typeof GreatPerson): boolean => Joined === Kind
        ),
        new Effect(
          (city: City, Joined: typeof GreatPerson, count: number): Yield =>
            new YieldType(
              perSpecialist * specialists * count,
              `joined:${Kind.name}`
            )
        )
      )
  );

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
export const joinedOf = (
  city: City,
  kinds: (typeof GreatPerson)[],
  game: Pick<Game, 'extension'>
): typeof GreatPerson | null => {
  const joined = joinedTo(city, game);

  return (
    kinds.find((Kind): boolean => (joined[typeNameOf(Kind)] ?? 0) > 0) ?? null
  );
};

/**
 * A unit built in a city a General has joined starts as a veteran: `Veteran` granted through core-unit-promotion's
 *  `grantPromotion`, as a set's Barracks grant it (`building`), with the kind that joined as the source, so an add-on
 *  such as Promotions can give something in its place (experience to the next level). Only a unit that can attack
 *  (not a Settler, a Diplomat or a Caravan), and with a city (not a great person, nor a unit given by an event).
 *  After the set's own rules (`Low`), so one its Barracks have made a veteran already isn't made one twice.
 */
export const joinedGeneralRules = (
  game: Pick<Game, 'extension' | 'rules' | 'unitImprovements'>,
  {
    prefix = 'base-unit-action-great-person',
    Veteran,
    kinds = [GreatGeneral],
  }: JoinedGeneralOptions
): UnitCreated[] => [
  new UnitCreated(
    `${prefix}:unit/created/joined-general`,
    new Low(),
    new Criterion((unit: Unit): boolean => unit.city() !== null),
    new Criterion((unit: Unit): boolean => !(unit instanceof GreatPerson)),
    new Criterion((unit: Unit): boolean => unit.attack().value() > 0),

    new Criterion(
      (unit: Unit): boolean =>
        joinedOf(unit.city() as City, kinds, game) !== null
    ),
    new Effect((unit: Unit): void => {
      // Asked here, not as a criterion: every rule's criteria are asked before any of their effects run.
      if (
        game.unitImprovements
          .getByUnit(unit)
          .some((improvement): boolean => improvement instanceof Veteran)
      ) {
        return;
      }

      grantPromotion(
        unit,
        Veteran,
        'building',
        {
          ruleRegistry: game.rules,
          unitImprovementRegistry: game.unitImprovements,
        },
        joinedOf(unit.city() as City, kinds, game)
      );
    })
  ),
];
