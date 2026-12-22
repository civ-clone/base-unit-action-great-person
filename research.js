"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.researchWhatIsLeft = exports.researchRules = exports.researchFrom = exports.researchAmount = exports.whatIsLeftOf = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const CompleteResearch_1 = require("./CompleteResearch");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatPersonResearch_1 = require("./Rules/GreatPersonResearch");
const GreatScientist_1 = require("@civ-clone/core-great-person/GreatScientist");
const Research_1 = require("@civ-clone/core-science/Yields/Research");
/** What is left of the advance `playerResearch` is researching: none while it researches nothing. */
const whatIsLeftOf = (playerResearch) => playerResearch.researching() === null
    ? 0
    : Math.max(0, playerResearch.cost().value() - playerResearch.progress().value());
exports.whatIsLeftOf = whatIsLeftOf;
/** How much `unit`'s research adds: the first `GreatPersonResearch` answer that is a number, else `whatIsLeftOf`. */
const researchAmount = (unit, playerResearch, game) => {
    var _a;
    return (_a = game.rules
        .process(GreatPersonResearch_1.default, unit, playerResearch)
        .find((amount) => typeof amount === 'number' && Number.isFinite(amount))) !== null && _a !== void 0 ? _a : (0, exports.whatIsLeftOf)(playerResearch);
};
exports.researchAmount = researchAmount;
/**
 * Adds `unit`'s research to its player's (`researchAmount`), which finishes the advance being researched by default,
 *  and uses the unit up. With nothing being researched, or the unit gone, nothing is done. `PlayerResearch#add` does
 *  the rest, as Darwin's Voyage's does: a set that withholds an advance (Civilization's computer players, on
 *  Chieftain) withholds this one too. Returns whether the unit was used.
 */
const researchFrom = (unit, game) => {
    const playerResearch = game.playerResearch.getByPlayer(unit.player());
    if (unit.destroyed() || playerResearch.researching() === null) {
        return false;
    }
    playerResearch.add(new Research_1.default((0, exports.researchAmount)(unit, playerResearch, game), 'base-unit-action-great-person:research'));
    unit.destroy();
    return true;
};
exports.researchFrom = researchFrom;
/**
 * The order to research: offered to a great person of `kinds` on its own tile, with moves left, while its player is
 *  researching an advance. Not while they research nothing: the order would have to ask them to choose an advance first,
 *  and an order's prompt on the page has no way to open the research choice yet, so it isn't offered until one is
 *  chosen, which the game asks for anyway.
 */
const researchRules = (game, { prefix = 'base-unit-action-great-person', kinds = [GreatScientist_1.default], } = {}) => [
    new Action_1.Action(`${prefix}:unit/action/complete-research`, Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => kinds.some((Kind) => unit instanceof Kind)), new Criterion_1.default((unit) => game.playerResearch.getByPlayer(unit.player()).researching() !== null), new Effect_1.default((unit, to, from) => new CompleteResearch_1.default(from, to, unit, game.rules, game.playerResearch))),
];
exports.researchRules = researchRules;
/**
 * A `GreatPersonResearch` rule for what is left of the advance being researched (`whatIsLeftOf`), the default, for a
 *  set's glue to name it.
 */
const researchWhatIsLeft = ({ prefix = 'base-unit-action-great-person', } = {}) => [
    new GreatPersonResearch_1.default(`${prefix}:great-person/research/what-is-left`, new Effect_1.default((unit, playerResearch) => (0, exports.whatIsLeftOf)(playerResearch))),
];
exports.researchWhatIsLeft = researchWhatIsLeft;
//# sourceMappingURL=research.js.map