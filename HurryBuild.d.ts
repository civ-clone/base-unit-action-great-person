import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import { HurryGame, HurryOptions } from './hurry';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A great person adds shields to what `city()`, its player's city it stands in, is building: what its
 *  `GreatPersonHurry` rules say, never more than what is left, and it is used up (`hurryFrom`).
 */
export declare class HurryBuild extends Action {
  static readonly transient: string[];
  private _city;
  private _game;
  private _options;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    game: HurryGame,
    options?: HurryOptions
  );
  city(): City;
  forUnit(unit: Unit): HurryBuild;
  perform(): void;
}
export default HurryBuild;
