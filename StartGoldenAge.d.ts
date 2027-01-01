import Action from '@civ-clone/core-unit/Action';
import { GoldenAgeOrderGame, GoldenAgeParties } from './goldenAge';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Great people start a golden age together: the unit given the order and as many of its player's other great people on
 *  its tile as its player needs, Artists last, or whoever else the game chooses, and they are used up (`goldenAgeFrom`).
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
    options: GoldenAgeParties
  );
  forUnit(unit: Unit): StartGoldenAge;
  perform(): void;
}
export default StartGoldenAge;
