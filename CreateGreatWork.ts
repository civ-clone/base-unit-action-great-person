import { GreatWorkGame, createGreatWorkFrom } from './greatWork';
import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** A great person makes a great work in `city()`, its player's city it stands in, for good, and is used up. */
export class CreateGreatWork extends Action {
  static readonly transient = ['_game'];

  private _city: City;
  private _game: GreatWorkGame;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    game: GreatWorkGame
  ) {
    super(from, to, unit, game.rules);

    this._city = city;
    this._game = game;
  }

  city(): City {
    return this._city;
  }

  // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
  //  the `City` goes.
  forUnit(unit: Unit): CreateGreatWork {
    return new CreateGreatWork(
      this.from(),
      this.to(),
      unit,
      this._city,
      this._game
    );
  }

  perform(): void {
    createGreatWorkFrom(this.unit(), this._city, this._game);
  }
}

export default CreateGreatWork;
