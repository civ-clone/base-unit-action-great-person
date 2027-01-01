import Action from '@civ-clone/core-unit/Action';
import { GoldenAgeOrderGame, GoldenAgeParties } from './goldenAge';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { goldenAgeFrom } from './goldenAge';

/**
 * Great people start a golden age together: the unit given the order and as many of its player's other great people on
 *  its tile as its player needs, Artists last, or whoever else the game chooses, and they are used up (`goldenAgeFrom`).
 */
export class StartGoldenAge extends Action {
  static readonly transient = ['_game', '_options'];
  private _game: GoldenAgeOrderGame;
  private _options: GoldenAgeParties;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    game: GoldenAgeOrderGame,
    options: GoldenAgeParties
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
