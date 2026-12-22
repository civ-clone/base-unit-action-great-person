import {
  Academy,
  Citadel,
  CustomsHouse,
  Landmark,
  Manufactory,
} from '@civ-clone/base-great-improvement/Improvements';
import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import {
  buildGreatImprovement,
  mayBuildGreatImprovement,
} from '@civ-clone/base-great-improvement/greatImprovements';
import BuildGreatImprovement from './BuildGreatImprovement';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GreatArtist from '@civ-clone/core-great-person/GreatArtist';
import GreatEngineer from '@civ-clone/core-great-person/GreatEngineer';
import GreatGeneral from '@civ-clone/core-great-person/GreatGeneral';
import GreatImprovementBuilt from './Rules/GreatImprovementBuilt';
import GreatMerchant from '@civ-clone/core-great-person/GreatMerchant';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatScientist from '@civ-clone/core-great-person/GreatScientist';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';

/** What building a great improvement reads of a game. */
export type ImproveGame = Pick<
  Game,
  'cities' | 'extension' | 'rules' | 'tileImprovements' | 'workedTiles'
>;

/** A row of `improveRules`' table: a kind, and the great improvement it builds. */
export type GreatImprovementOf = [typeof GreatPerson, typeof TileImprovement];

/** The great improvement each kind builds, as Civilization V's (base-great-improvement's). */
export const greatImprovementsOf: GreatImprovementOf[] = [
  [GreatScientist, Academy],
  [GreatEngineer, Manufactory],
  [GreatMerchant, CustomsHouse],
  [GreatArtist, Landmark],
  [GreatGeneral, Citadel],
];

/** The great improvement `unit` builds, by `table`: the first row its kind is, or `null`. */
export const greatImprovementFor = (
  unit: Unit,
  table: GreatImprovementOf[] = greatImprovementsOf
): typeof TileImprovement | null =>
  table.find(([Kind]): boolean => unit instanceof Kind)?.[1] ?? null;

/**
 * `unit` builds `Improvement` on the tile it stands on, at once (base-great-improvement's `buildGreatImprovement`), and
 *  is used up; then the `GreatImprovementBuilt` rules are processed. Asked again as it is done, so nothing is done for
 *  a unit gone, or a tile its player may no longer build on (`mayBuildGreatImprovement`): another player's city has
 *  started working it, say. A great person whose improvement the set's rules didn't put on the tile isn't used up.
 *  Returns the improvement, or `null`.
 */
export const improveFrom = (
  unit: Unit,
  Improvement: typeof TileImprovement,
  game: ImproveGame
): TileImprovement | null => {
  const tile = unit.tile();

  if (
    unit.destroyed() ||
    !mayBuildGreatImprovement(unit.player(), tile, game)
  ) {
    return null;
  }

  const improvement = buildGreatImprovement(
    Improvement,
    tile,
    unit.player(),
    game
  );

  // Only one the set's rules put on the tile uses the great person up.
  if (!game.tileImprovements.includes(improvement)) {
    return null;
  }

  unit.destroy();
  game.rules.process(GreatImprovementBuilt, unit, improvement);

  return improvement;
};

/** Options for `improveRules`. */
export interface ImproveRuleOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** The great improvement each kind builds: `greatImprovementsOf` without. */
  improvements?: GreatImprovementOf[];
}

/**
 * The order to build a great improvement (`BuildGreatImprovement`): offered to a great person of a kind `improvements`
 *  has, on its own tile, with moves left, where its player may have one built (`mayBuildGreatImprovement`: a land tile
 *  in their territory, not a city's, with no great improvement yet). The game needs base-great-improvement's
 *  `registerGreatImprovements` too.
 */
export const improveRules = (
  game: ImproveGame,
  {
    prefix = 'base-unit-action-great-person',
    improvements = greatImprovementsOf,
  }: ImproveRuleOptions = {}
): UnitActionRule[] => [
  new UnitActionRule(
    `${prefix}:unit/action/build-great-improvement`,
    hasMovesLeft,
    isCurrentTile,
    new Criterion(
      (unit: Unit): boolean => greatImprovementFor(unit, improvements) !== null
    ),
    new Criterion((unit: Unit, to: Tile, from: Tile): boolean =>
      mayBuildGreatImprovement(unit.player(), from, game)
    ),
    new Effect(
      (unit: Unit, to: Tile, from: Tile): BuildGreatImprovement =>
        new BuildGreatImprovement(
          from,
          to,
          unit,
          greatImprovementFor(unit, improvements)!,
          game
        )
    )
  ),
];
