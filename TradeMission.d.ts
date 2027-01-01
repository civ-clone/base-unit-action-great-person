import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import { TradeMissionGame, TradeMissionOptions } from './trade';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A great person beside `city()`, or in it where the rules have it (`within`), a rival's city at peace with its player,
 *  brings its player gold: what its `GreatPersonTradeMission` rules say, and it is used up (`tradeMissionFrom`). It
 *  sets up no trade route, and gives no research.
 */
export declare class TradeMission extends Action {
  static readonly transient: string[];
  private _city;
  private _game;
  private _options;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    game: TradeMissionGame,
    options?: TradeMissionOptions
  );
  city(): City;
  forUnit(unit: Unit): TradeMission;
  perform(): void;
}
export default TradeMission;
