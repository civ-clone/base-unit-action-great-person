import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import City from '@civ-clone/core-city/City';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GreatEngineer from '@civ-clone/core-great-person/GreatEngineer';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonHurried from './Rules/GreatPersonHurried';
import GreatPersonHurry from './Rules/GreatPersonHurry';
import HurryBuild from './HurryBuild';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Tile from '@civ-clone/core-world/Tile';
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
export const leftToBuild = (
  city: City,
  game: Pick<Game, 'cityBuilds'>
): number => {
  const cityBuild = game.cityBuilds.getByCity(city);

  return cityBuild.building() === null ? 0 : Math.max(0, cityBuild.remaining());
};

/** The city `unit` stands in, if it is its player's: the only one it can hurry. */
export const hurryCityOf = (
  unit: Unit,
  game: Pick<Game, 'cities'>
): City | null => {
  const city = game.cities.getByTile(unit.tile());

  return city !== null && !city.destroyed() && city.player() === unit.player()
    ? city
    : null;
};

/**
 * How many shields `unit` adds to what `city` is building: the first `GreatPersonHurry` answer that is a number, else
 *  what is left, and never more than what is left (`leftToBuild`), nor less than none.
 */
export const hurryAmount = (
  unit: Unit,
  city: City,
  game: Pick<HurryGame, 'cityBuilds' | 'rules'>
): number => {
  const left = leftToBuild(city, game);

  return Math.max(0, Math.min(left, fullHurry(unit, city, game) ?? left));
};

/**
 * What `unit` would add to `city`'s build were there no less than that left: the first `GreatPersonHurry` answer that
 *  is a number, never less than none, or `null` with none (when it adds whatever is left). For a computer player
 *  weighing a small build against the great person's worth.
 */
export const fullHurry = (
  unit: Unit,
  city: City,
  game: Pick<HurryGame, 'rules'>
): number | null => {
  const answer = game.rules
    .process(GreatPersonHurry, unit, city)
    .find(
      (amount: unknown): amount is number =>
        typeof amount === 'number' && Number.isFinite(amount)
    );

  return answer === undefined ? null : Math.max(0, answer);
};

/**
 * Adds `unit`'s shields (`hurryAmount`) to what `city` is building, with `CityBuild#add`, as the Caravan's are, and
 *  uses the unit up; then the `GreatPersonHurried` rules are processed. Not for a unit gone, a city that isn't the one
 *  it stands in or isn't its player's, nor while the city builds nothing or has nothing left to build: then nothing is
 *  done, and the unit waits. Nothing else is special: changing what is built afterwards keeps the shields or not as
 *  the set's own rules have it, and several great people can hurry the same build. Returns the shields added.
 */
export const hurryFrom = (
  unit: Unit,
  city: City,
  game: HurryGame,
  { production = Production }: HurryOptions = {}
): number => {
  if (unit.destroyed() || hurryCityOf(unit, game) !== city) {
    return 0;
  }

  const shields = hurryAmount(unit, city, game);

  if (shields <= 0) {
    return 0;
  }

  game.cityBuilds
    .getByCity(city)
    .add(new production(shields, 'base-unit-action-great-person:hurry'));

  unit.destroy();

  game.rules.process(GreatPersonHurried, unit, city, shields);

  return shields;
};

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
export const hurryRules = (
  game: HurryGame,
  {
    prefix = 'base-unit-action-great-person',
    kinds = [GreatEngineer],
    ...options
  }: HurryRuleOptions = {}
): UnitActionRule[] => [
  new UnitActionRule(
    `${prefix}:unit/action/hurry-build`,
    hasMovesLeft,
    isCurrentTile,
    new Criterion((unit: Unit): boolean =>
      kinds.some((Kind): boolean => unit instanceof Kind)
    ),
    new Criterion((unit: Unit): boolean => {
      const city = hurryCityOf(unit, game);

      return city !== null && hurryAmount(unit, city, game) > 0;
    }),
    new Effect(
      (unit: Unit, to: Tile, from: Tile): HurryBuild =>
        new HurryBuild(from, to, unit, hurryCityOf(unit, game)!, game, options)
    )
  ),
];

/** A `GreatPersonHurry` rule for what is left to build, the default, for a set's glue to name. */
export const hurryWhatIsLeft = (
  game: Pick<Game, 'cityBuilds'>,
  {
    prefix = 'base-unit-action-great-person',
  }: Pick<HurryRuleOptions, 'prefix'> = {}
): GreatPersonHurry[] => [
  new GreatPersonHurry(
    `${prefix}:great-person/hurry/what-is-left`,
    new Effect((unit: Unit, city: City): number => leftToBuild(city, game))
  ),
];

/**
 * A `GreatPersonHurry` rule for `base` shields and `perSize` more for each of the city's size, as Civilization V's
 *  Great Engineer has (300 + 30 × size there): never more than what is left, as every answer.
 */
export const hurryBySize = (
  game: Pick<Game, 'cityGrowth'>,
  {
    prefix = 'base-unit-action-great-person',
    base,
    perSize,
  }: Pick<HurryRuleOptions, 'prefix'> & { base: number; perSize: number }
): GreatPersonHurry[] => [
  new GreatPersonHurry(
    `${prefix}:great-person/hurry/by-size`,
    new Effect(
      (unit: Unit, city: City): number =>
        base + perSize * game.cityGrowth.getByCity(city).size()
    )
  ),
];
