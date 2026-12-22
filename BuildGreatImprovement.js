"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BuildGreatImprovement = void 0;
const improve_1 = require("./improve");
const Action_1 = require("@civ-clone/core-unit/Action");
/**
 * A great person builds `improvement()`, its kind's great tile improvement, on the tile it stands on, at once, and is
 *  used up (`improveFrom`), as Civilization V's: religion's `BuildHolySite` is the same.
 */
class BuildGreatImprovement extends Action_1.default {
    constructor(from, to, unit, improvement, game) {
        super(from, to, unit, game.rules);
        this._game = game;
        this._improvement = improvement;
    }
    improvement() {
        return this._improvement;
    }
    // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
    //  the improvement goes.
    forUnit(unit) {
        return new BuildGreatImprovement(this.from(), this.to(), unit, this._improvement, this._game);
    }
    perform() {
        (0, improve_1.improveFrom)(this.unit(), this._improvement, this._game);
    }
}
exports.BuildGreatImprovement = BuildGreatImprovement;
BuildGreatImprovement.transient = ['_game'];
exports.default = BuildGreatImprovement;
//# sourceMappingURL=BuildGreatImprovement.js.map