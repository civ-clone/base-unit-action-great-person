import Action from '@civ-clone/core-unit/Action';
import { GoldenAgeOrderGame } from './goldenAge';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { goldenAgeFrom } from './goldenAge';

/**
 * Great people on one tile start a golden age together: the unit given the order and as many of its player's other
 *  great people there as its player needs, Artists last, and they are used up (`goldenAgeFrom`).
 */
export class StartGoldenAge extends Action {
  static readonly transient = ['_game', '_options'];
  private _game: GoldenAgeOrderGame;
  private _options: {
    worth: (unit: Unit) => number;
    uses: (unit: Unit) => boolean;
  };

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    game: GoldenAgeOrderGame,
    options: { worth: (unit: Unit) => number; uses: (unit: Unit) => boolean }
  ) {
    super(from, to, unit, game.rules);

    this._game = game;
    this._options = options;
  }

  forUnit(unit: Unit): StartGoldenAge {
    return new StartGoldenAge(
      this.from(),
      this.to(),
      unit,
      this._game,
      this._options
    );
  }

  perform(): void {
    goldenAgeFrom(this.unit(), this._game, this._options);
  }
}

export default StartGoldenAge;
