import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import { HurryGame, HurryOptions, hurryFrom } from './hurry';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A great person adds shields to what `city()`, its player's city it stands in, is building: what its
 *  `GreatPersonHurry` rules say, never more than what is left, and it is used up (`hurryFrom`).
 */
export class HurryBuild extends Action {
  static readonly transient = ['_game', '_options'];
  private _city: City;
  private _game: HurryGame;
  private _options: HurryOptions;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    game: HurryGame,
    options: HurryOptions = {}
  ) {
    super(from, to, unit, game.rules);

    this._city = city;
    this._game = game;
    this._options = options;
  }

  city(): City {
    return this._city;
  }

  // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
  //  the `City` goes.
  forUnit(unit: Unit): HurryBuild {
    return new HurryBuild(
      this.from(),
      this.to(),
      unit,
      this._city,
      this._game,
      this._options
    );
  }

  perform(): void {
    hurryFrom(this.unit(), this._city, this._game, this._options);
  }
}

export default HurryBuild;
