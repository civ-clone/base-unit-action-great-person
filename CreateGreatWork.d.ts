import { GreatWorkGame } from './greatWork';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/** A great person makes a great work in `city()`, its player's city it stands in, for good, and is used up. */
export declare class CreateGreatWork extends Action {
  static readonly transient: string[];
  private _city;
  private _game;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    game: GreatWorkGame
  );
  city(): City;
  forUnit(unit: Unit): CreateGreatWork;
  perform(): void;
}
export default CreateGreatWork;
