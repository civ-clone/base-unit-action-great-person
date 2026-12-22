"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.improveRules = exports.improveFrom = exports.greatImprovementFor = exports.greatImprovementsOf = void 0;
const Improvements_1 = require("@civ-clone/base-great-improvement/Improvements");
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const greatImprovements_1 = require("@civ-clone/base-great-improvement/greatImprovements");
const BuildGreatImprovement_1 = require("./BuildGreatImprovement");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatArtist_1 = require("@civ-clone/core-great-person/GreatArtist");
const GreatEngineer_1 = require("@civ-clone/core-great-person/GreatEngineer");
const GreatGeneral_1 = require("@civ-clone/core-great-person/GreatGeneral");
const GreatImprovementBuilt_1 = require("./Rules/GreatImprovementBuilt");
const GreatMerchant_1 = require("@civ-clone/core-great-person/GreatMerchant");
const GreatScientist_1 = require("@civ-clone/core-great-person/GreatScientist");
/** The great improvement each kind builds, as Civilization V's (base-great-improvement's). */
exports.greatImprovementsOf = [
    [GreatScientist_1.default, Improvements_1.Academy],
    [GreatEngineer_1.default, Improvements_1.Manufactory],
    [GreatMerchant_1.default, Improvements_1.CustomsHouse],
    [GreatArtist_1.default, Improvements_1.Landmark],
    [GreatGeneral_1.default, Improvements_1.Citadel],
];
/** The great improvement `unit` builds, by `table`: the first row its kind is, or `null`. */
const greatImprovementFor = (unit, table = exports.greatImprovementsOf) => { var _a, _b; return (_b = (_a = table.find(([Kind]) => unit instanceof Kind)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : null; };
exports.greatImprovementFor = greatImprovementFor;
/**
 * `unit` builds `Improvement` on the tile it stands on, at once (base-great-improvement's `buildGreatImprovement`), and
 *  is used up; then the `GreatImprovementBuilt` rules are processed. Asked again as it is done, so nothing is done for
 *  a unit gone, or a tile its player may no longer build on (`mayBuildGreatImprovement`): another player's city has
 *  started working it, say. A great person whose improvement the set's rules didn't put on the tile isn't used up.
 *  Returns the improvement, or `null`.
 */
const improveFrom = (unit, Improvement, game) => {
    const tile = unit.tile();
    if (unit.destroyed() ||
        !(0, greatImprovements_1.mayBuildGreatImprovement)(unit.player(), tile, game)) {
        return null;
    }
    const improvement = (0, greatImprovements_1.buildGreatImprovement)(Improvement, tile, unit.player(), game);
    // Only one the set's rules put on the tile uses the great person up.
    if (!game.tileImprovements.includes(improvement)) {
        return null;
    }
    unit.destroy();
    game.rules.process(GreatImprovementBuilt_1.default, unit, improvement);
    return improvement;
};
exports.improveFrom = improveFrom;
/**
 * The order to build a great improvement (`BuildGreatImprovement`): offered to a great person of a kind `improvements`
 *  has, on its own tile, with moves left, where its player may have one built (`mayBuildGreatImprovement`: a land tile
 *  in their territory, not a city's, with no great improvement yet). The game needs base-great-improvement's
 *  `registerGreatImprovements` too.
 */
const improveRules = (game, { prefix = 'base-unit-action-great-person', improvements = exports.greatImprovementsOf, } = {}) => [
    new Action_1.Action(`${prefix}:unit/action/build-great-improvement`, Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => (0, exports.greatImprovementFor)(unit, improvements) !== null), new Criterion_1.default((unit, to, from) => (0, greatImprovements_1.mayBuildGreatImprovement)(unit.player(), from, game)), new Effect_1.default((unit, to, from) => new BuildGreatImprovement_1.default(from, to, unit, (0, exports.greatImprovementFor)(unit, improvements), game))),
];
exports.improveRules = improveRules;
//# sourceMappingURL=improve.js.map