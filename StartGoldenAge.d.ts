import Action from '@civ-clone/core-unit/Action';
import { GoldenAgeOrderGame } from './goldenAge';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Great people on one tile start a golden age together: the unit given the order and as many of its player's other
 *  great people there as its player needs, Artists last, and they are used up (`goldenAgeFrom`).
 */
export declare class StartGoldenAge extends Action {
  static readonly transient: string[];
  private _game;
  private _options;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    game: GoldenAgeOrderGame,
    options: {
      worth: (unit: Unit) => number;
      uses: (unit: Unit) => boolean;
    }
  );
  forUnit(unit: Unit): StartGoldenAge;
  perform(): void;
}
export default StartGoldenAge;
