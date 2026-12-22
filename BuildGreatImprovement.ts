import { ImproveGame, improveFrom } from './improve';
import Action from '@civ-clone/core-unit/Action';
import Tile from '@civ-clone/core-world/Tile';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A great person builds `improvement()`, its kind's great tile improvement, on the tile it stands on, at once, and is
 *  used up (`improveFrom`), as Civilization V's: religion's `BuildHolySite` is the same.
 */
export class BuildGreatImprovement extends Action {
  static readonly transient = ['_game'];
  private _game: ImproveGame;
  private _improvement: typeof TileImprovement;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    improvement: typeof TileImprovement,
    game: ImproveGame
  ) {
    super(from, to, unit, game.rules);

    this._game = game;
    this._improvement = improvement;
  }

  improvement(): typeof TileImprovement {
    return this._improvement;
  }

  // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
  //  the improvement goes.
  forUnit(unit: Unit): BuildGreatImprovement {
    return new BuildGreatImprovement(
      this.from(),
      this.to(),
      unit,
      this._improvement,
      this._game
    );
  }

  perform(): void {
    improveFrom(this.unit(), this._improvement, this._game);
  }
}

export default BuildGreatImprovement;
