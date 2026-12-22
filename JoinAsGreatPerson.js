"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JoinAsGreatPerson = void 0;
const join_1 = require("./join");
const Action_1 = require("@civ-clone/core-unit/Action");
/**
 * A great person joins `city()`, its player's city it stands in, for good, and is used up (`joinFrom`). Its class name
 *  is its own: base-unit-action-join-city's `JoinCity` is the Settlers'.
 */
class JoinAsGreatPerson extends Action_1.default {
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
        return new JoinAsGreatPerson(this.from(), this.to(), unit, this._city, this._game);
    }
    perform() {
        (0, join_1.joinFrom)(this.unit(), this._city, this._game);
    }
}
exports.JoinAsGreatPerson = JoinAsGreatPerson;
JoinAsGreatPerson.transient = ['_game'];
exports.default = JoinAsGreatPerson;
//# sourceMappingURL=JoinAsGreatPerson.js.map