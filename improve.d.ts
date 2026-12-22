import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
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
export declare const greatImprovementsOf: GreatImprovementOf[];
/** The great improvement `unit` builds, by `table`: the first row its kind is, or `null`. */
export declare const greatImprovementFor: (
  unit: Unit,
  table?: GreatImprovementOf[]
) => typeof TileImprovement | null;
/**
 * `unit` builds `Improvement` on the tile it stands on, at once (base-great-improvement's `buildGreatImprovement`), and
 *  is used up; then the `GreatImprovementBuilt` rules are processed. Asked again as it is done, so nothing is done for
 *  a unit gone, or a tile its player may no longer build on (`mayBuildGreatImprovement`): another player's city has
 *  started working it, say. A great person whose improvement the set's rules didn't put on the tile isn't used up.
 *  Returns the improvement, or `null`.
 */
export declare const improveFrom: (
  unit: Unit,
  Improvement: typeof TileImprovement,
  game: ImproveGame
) => TileImprovement | null;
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
export declare const improveRules: (
  game: ImproveGame,
  { prefix, improvements }?: ImproveRuleOptions
) => UnitActionRule[];
