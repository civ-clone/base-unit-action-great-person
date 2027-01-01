"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StartGoldenAge = void 0;
const Action_1 = require("@civ-clone/core-unit/Action");
const goldenAge_1 = require("./goldenAge");
/**
 * Great people start a golden age together: the unit given the order and as many of its player's other great people on
 *  its tile as its player needs, Artists last, or whoever else the game chooses, and they are used up (`goldenAgeFrom`).
 */
class StartGoldenAge extends Action_1.default {
    constructor(from, to, unit, game, options) {
        super(from, to, unit, game.rules);
        this._game = game;
        this._options = options;
    }
    forUnit(unit) {
        return new StartGoldenAge(this.from(), this.to(), unit, this._game, this._options);
    }
    perform() {
        (0, goldenAge_1.goldenAgeFrom)(this.unit(), this._game, this._options);
    }
}
exports.StartGoldenAge = StartGoldenAge;
StartGoldenAge.transient = ['_game', '_options'];
exports.default = StartGoldenAge;
//# sourceMappingURL=StartGoldenAge.js.map