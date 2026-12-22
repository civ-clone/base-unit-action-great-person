import { ImproveGame } from './improve';
import Action from '@civ-clone/core-unit/Action';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A great person builds `improvement()`, its kind's great tile improvement, on the tile it stands on, at once, and is
 *  used up (`improveFrom`), as Civilization V's: religion's `BuildHolySite` is the same.
 */
export declare class BuildGreatImprovement extends Action {
  static readonly transient: string[];
  private _game;
  private _improvement;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    improvement: typeof TileImprovement,
    game: ImproveGame
  );
  improvement(): typeof TileImprovement;
  forUnit(unit: Unit): BuildGreatImprovement;
  perform(): void;
}
export default BuildGreatImprovement;
