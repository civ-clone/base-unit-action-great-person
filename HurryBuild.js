"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HurryBuild = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const hurry_1 = require("./hurry");
/**
 * A great person adds shields to what `city()`, its player's city it stands in, is building: what its
 *  `GreatPersonHurry` rules say, never more than what is left, and it is used up (`hurryFrom`).
 */
class HurryBuild extends Action_1.default {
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
        return new HurryBuild(this.from(), this.to(), unit, this._city, this._game, this._options);
    }
    perform() {
        (0, hurry_1.hurryFrom)(this.unit(), this._city, this._game, this._options);
    }
}
exports.HurryBuild = HurryBuild;
HurryBuild.transient = ['_game', '_options'];
exports.default = HurryBuild;
//# sourceMappingURL=HurryBuild.js.map