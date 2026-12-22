import { JoinGame } from './join';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A great person joins `city()`, its player's city it stands in, for good, and is used up (`joinFrom`). Its class name
 *  is its own: base-unit-action-join-city's `JoinCity` is the Settlers'.
 */
export declare class JoinAsGreatPerson extends Action {
  static readonly transient: string[];
  private _city;
  private _game;
  constructor(from: Tile, to: Tile, unit: Unit, city: City, game: JoinGame);
  city(): City;
  forUnit(unit: Unit): JoinAsGreatPerson;
  perform(): void;
}
export default JoinAsGreatPerson;
