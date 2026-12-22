import { JoinGame, joinFrom } from './join';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A great person joins `city()`, its player's city it stands in, for good, and is used up (`joinFrom`). Its class name
 *  is its own: base-unit-action-join-city's `JoinCity` is the Settlers'.
 */
export class JoinAsGreatPerson extends Action {
  static readonly transient = ['_game'];
  private _city: City;
  private _game: JoinGame;

  constructor(from: Tile, to: Tile, unit: Unit, city: City, game: JoinGame) {
    super(from, to, unit, game.rules);

    this._city = city;
    this._game = game;
  }

  city(): City {
    return this._city;
  }

  // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
  //  the `City` goes.
  forUnit(unit: Unit): JoinAsGreatPerson {
    return new JoinAsGreatPerson(
      this.from(),
      this.to(),
      unit,
      this._city,
      this._game
    );
  }

  perform(): void {
    joinFrom(this.unit(), this._city, this._game);
  }
}

export default JoinAsGreatPerson;
