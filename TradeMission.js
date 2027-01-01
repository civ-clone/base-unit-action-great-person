"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradeMission = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const trade_1 = require("./trade");
/**
 * A great person beside `city()`, or in it where the rules have it (`within`), a rival's city at peace with its player,
 *  brings its player gold: what its `GreatPersonTradeMission` rules say, and it is used up (`tradeMissionFrom`). It
 *  sets up no trade route, and gives no research.
 */
class TradeMission extends Action_1.default {
    constructor(from, to, unit, city, game, options = {}) {
        super(from, to, unit, game.rules);
        this._city = city;
        this._game = game;
        this._options = options;
    }
    city() {
        return this._city;
    }
    // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
    //  the `City` goes.
    forUnit(unit) {
        return new TradeMission(this.from(), this.to(), unit, this._city, this._game, this._options);
    }
    perform() {
        (0, trade_1.tradeMissionFrom)(this.unit(), this._city, this._game, this._options);
    }
}
exports.TradeMission = TradeMission;
TradeMission.transient = ['_game', '_options'];
exports.default = TradeMission;
//# sourceMappingURL=TradeMission.js.map