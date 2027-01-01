import Action from '@civ-clone/core-unit/Action';
import City from '@civ-clone/core-city/City';
import {
  TradeMissionGame,
  TradeMissionOptions,
  tradeMissionFrom,
} from './trade';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/**
 * A great person beside `city()`, or in it where the rules have it (`within`), a rival's city at peace with its player,
 *  brings its player gold: what its `GreatPersonTradeMission` rules say, and it is used up (`tradeMissionFrom`). It
 *  sets up no trade route, and gives no research.
 */
export class TradeMission extends Action {
  static readonly transient = ['_game', '_options'];
  private _city: City;
  private _game: TradeMissionGame;
  private _options: TradeMissionOptions;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    city: City,
    game: TradeMissionGame,
    options: TradeMissionOptions = {}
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
  forUnit(unit: Unit): TradeMission {
    return new TradeMission(
      this.from(),
      this.to(),
      unit,
      this._city,
      this._game,
      this._options
    );
  }

  perform(): void {
    tradeMissionFrom(this.unit(), this._city, this._game, this._options);
  }
}

export default TradeMission;
