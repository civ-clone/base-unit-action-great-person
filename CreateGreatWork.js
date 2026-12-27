"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateGreatWork = void 0;
const greatWork_1 = require("./greatWork");
const Action_1 = require("@civ-clone/core-unit/Action");
/** A great person makes a great work in `city()`, its player's city it stands in, for good, and is used up. */
class CreateGreatWork extends Action_1.default {
    constructor(from, to, unit, city, game) {
        super(from, to, unit, game.rules);
        this._city = city;
        this._game = game;
    }
    city() {
        return this._city;
    }
    // `Action.forUnit` rebuilds an action from `(from, to, unit, ruleRegistry)`, which would put the `RuleRegistry` where
    //  the `City` goes.
    forUnit(unit) {
        return new CreateGreatWork(this.from(), this.to(), unit, this._city, this._game);
    }
    perform() {
        (0, greatWork_1.createGreatWorkFrom)(this.unit(), this._city, this._game);
    }
}
exports.CreateGreatWork = CreateGreatWork;
CreateGreatWork.transient = ['_game'];
exports.default = CreateGreatWork;
//# sourceMappingURL=CreateGreatWork.js.map