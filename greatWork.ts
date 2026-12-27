import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import CityGreatWorks, { cityGreatWorks } from './CityGreatWorks';
import City from '@civ-clone/core-city/City';
import CityDestroyed from '@civ-clone/core-city/Rules/Destroyed';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import CreateGreatWork from './CreateGreatWork';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GreatArtist from '@civ-clone/core-great-person/GreatArtist';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatWorkCreated from './Rules/GreatWorkCreated';
import GreatWorkYield from './Rules/GreatWorkYield';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import { hurryCityOf } from './hurry';

/** What making great works reads of a game. */
export type GreatWorkGame = Pick<Game, 'cities' | 'extension' | 'rules'>;

/** The city `unit` would make a great work in: the one it stands in, if it is its player's. */
export const greatWorkCityOf = (
  unit: Unit,
  game: Pick<Game, 'cities'>
): City | null => hurryCityOf(unit, game);

/** How many great works have been made in `city`. */
export const greatWorksIn = (
  city: City,
  game: Pick<Game, 'extension'>
): number => game.extension(cityGreatWorks).count(city);

/**
 * `unit` makes a great work in `city`, the city it stands in, for good: it is counted in the city's saved record of
 *  great works and used up, and then the `GreatWorkCreated` rules are processed. Not for a unit gone, one that isn't a
 *  great person, or a city that isn't the one it stands in or isn't its player's: then nothing is done. Returns whether
 *  it made one.
 */
export const createGreatWorkFrom = (
  unit: Unit,
  city: City,
  game: GreatWorkGame
): boolean => {
  if (
    unit.destroyed() ||
    !(unit instanceof GreatPerson) ||
    greatWorkCityOf(unit, game) !== city
  ) {
    return false;
  }

  game.extension(cityGreatWorks).forCity(city).add();
  unit.destroy();
  game.rules.process(GreatWorkCreated, unit, city);

  return true;
};

/**
 * What the great works made in `city` add to its yields: the `GreatWorkYield` answers for as many as have been made.
 */
export const greatWorkYields = (
  city: City,
  game: Pick<Game, 'extension' | 'rules'>
): Yield[] => {
  const count = greatWorksIn(city, game);

  if (count <= 0) {
    return [];
  }

  return game.rules
    .process(GreatWorkYield, city, count)
    .flat()
    .filter((answer: unknown): answer is Yield => answer instanceof Yield);
};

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
export const registerGreatWorks = (
  game: GreatWorkGame & Pick<Game, 'classes'>,
  {
    prefix = 'base-unit-action-great-person',
    kinds = [GreatArtist],
  }: GreatWorkOptions = {}
): void => {
  game.classes.register(CityGreatWorks);

  game.rules.register(
    new UnitActionRule(
      `${prefix}:unit/action/create-great-work`,
      hasMovesLeft,
      isCurrentTile,
      new Criterion((unit: Unit): boolean =>
        kinds.some((Kind): boolean => unit instanceof Kind)
      ),
      new Criterion(
        (unit: Unit): boolean => greatWorkCityOf(unit, game) !== null
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile): CreateGreatWork =>
          new CreateGreatWork(
            from,
            to,
            unit,
            greatWorkCityOf(unit, game)!,
            game
          )
      )
    ),
    new CityYield(
      `${prefix}:city/yield/great-works`,
      // Asked of every city each time its yields are, so a lookup: only a city with a great work has a record.
      new Criterion(
        (city: City): boolean =>
          game.extension(cityGreatWorks).getByCity(city) !== null
      ),
      new Effect((city: City): Yield[] => greatWorkYields(city, game))
    ),
    new CityDestroyed(
      `${prefix}:city/destroyed/great-works`,
      new Effect((city: City): void =>
        game.extension(cityGreatWorks).forget(city)
      )
    )
  );
};

/** A `GreatWorkYield` rule giving `perWork` of `YieldType` for each great work made in a city. */
export const greatWorkYieldOf = (
  YieldType: typeof Yield,
  perWork: number,
  { prefix = 'base-unit-action-great-person' }: { prefix?: string } = {}
): GreatWorkYield =>
  new GreatWorkYield(
    `${prefix}:great-work/yield/${YieldType.name}`,
    new Effect(
      (city: City, count: number): Yield =>
        new YieldType(perWork * count, 'great-works')
    )
  );
