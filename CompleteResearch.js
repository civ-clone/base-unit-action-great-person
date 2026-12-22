"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompleteResearch = void 0;
const PlayerResearchRegistry_1 = require("@civ-clone/core-science/PlayerResearchRegistry");
const RuleRegistry_1 = require("@civ-clone/core-rule/RuleRegistry");
const Action_1 = require("@civ-clone/core-unit/Action");
const research_1 = require("./research");
/**
 * A great person's research: what its `GreatPersonResearch` rules say is added to its player's research, which
 *  finishes the advance being researched by default, as Darwin's Voyage does, and the great person is used up. With
 *  nothing being researched, nothing is done, and the great person waits.
 */
class CompleteResearch extends Action_1.default {
    constructor(from, to, unit, ruleRegistry = RuleRegistry_1.instance, playerResearchRegistry = PlayerResearchRegistry_1.instance) {
        super(from, to, unit, ruleRegistry);
        this._playerResearchRegistry = playerResearchRegistry;
    }
    forUnit(unit) {
        return new CompleteResearch(this.from(), this.to(), unit, this.ruleRegistry(), this._playerResearchRegistry);
    }
    perform() {
        (0, research_1.researchFrom)(this.unit(), {
            playerResearch: this._playerResearchRegistry,
            rules: this.ruleRegistry(),
        });
    }
}
exports.CompleteResearch = CompleteResearch;
CompleteResearch.transient = ['_playerResearchRegistry'];
exports.default = CompleteResearch;
//# sourceMappingURL=CompleteResearch.js.map