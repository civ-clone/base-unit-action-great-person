"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tradeMissionFromHistory = exports.tradeMissionRules = exports.tradeMissionFrom = exports.treasuryOf = exports.tradeCityFor = exports.tradeMissionAmount = exports.tradeMissionHistory = exports.atPeace = void 0;
const Or_1 = require("@civ-clone/core-rule/Criteria/Or");
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const treatyLevel_1 = require("@civ-clone/base-diplomacy/lib/treatyLevel");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const Gold_1 = require("@civ-clone/base-city-yield-gold/Gold");
const GreatMerchant_1 = require("@civ-clone/core-great-person/GreatMerchant");
const GreatPersonTradeMission_1 = require("./Rules/GreatPersonTradeMission");
const GreatPersonTraded_1 = require("./Rules/GreatPersonTraded");
const TradeMission_1 = require("./TradeMission");
const greatPeople_1 = require("@civ-clone/core-great-person/greatPeople");
const isBarbarian_1 = require("@civ-clone/base-civilization-barbarian/isBarbarian");
/**
 * Whether `player` and `other` are at peace, allies included, as the diplomacy packages have it
 *  (`hasTreatyLevel(…, TreatyLevel.Peace)`): not at war, and not under a ceasefire alone.
 */
const atPeace = (player, other, game) => (0, treatyLevel_1.hasTreatyLevel)({ interactionRegistry: game.interactions }, player, other, treatyLevel_1.TreatyLevel.Peace);
exports.atPeace = atPeace;
/** What `city` made of the yield its history records, over the turns recorded: none with none. */
const tradeMissionHistory = (city, game) => (0, greatPeople_1.historyOf)(city, game).reduce((total, value) => total + value, 0);
exports.tradeMissionHistory = tradeMissionHistory;
/**
 * How much gold `unit`'s trade mission to `city` brings: the first `GreatPersonTradeMission` answer that is a number,
 *  else `tradeMissionHistory`, in whole gold, and never less than none.
 */
const tradeMissionAmount = (unit, city, game) => {
    const answer = game.rules
        .process(GreatPersonTradeMission_1.default, unit, city)
        .find((amount) => typeof amount === 'number' && Number.isFinite(amount));
    return Math.max(0, Math.floor(answer !== null && answer !== void 0 ? answer : (0, exports.tradeMissionHistory)(city, game)));
};
exports.tradeMissionAmount = tradeMissionAmount;
/**
 * The city on `to` that `unit` can send a trade mission to: one beside it, of another player who isn't a barbarian
 *  and is at peace with `unit`'s (`atPeace`), from land, with gold to bring, or with `within` the one it's in. `null`
 *  for any other.
 */
const tradeCityFor = (unit, to, game, from = unit.tile(), { within = false } = {}) => {
    const city = game.cities.getByTile(to);
    return city !== null &&
        !city.destroyed() &&
        ((within && to === from) || (to.isNeighbourOf(from) && from.isLand())) &&
        city.player() !== unit.player() &&
        !(0, isBarbarian_1.default)(city.player()) &&
        (0, exports.atPeace)(unit.player(), city.player(), game) &&
        (0, exports.tradeMissionAmount)(unit, city, game) > 0
        ? city
        : null;
};
exports.tradeCityFor = tradeCityFor;
/** `player`'s treasury of `gold`, or of a kind of it, or `null`. */
const treasuryOf = (player, game, gold = Gold_1.default) => {
    var _a;
    return (_a = game.playerTreasuries
        .getByPlayer(player)
        .find((treasury) => treasury.yield() === gold ||
        Object.prototype.isPrototypeOf.call(gold, treasury.yield()))) !== null && _a !== void 0 ? _a : null;
};
exports.treasuryOf = treasuryOf;
/**
 * Adds the gold `unit`'s trade mission to `city` brings (`tradeMissionAmount`) to its player's treasury, and uses the
 *  unit up; then the `GreatPersonTraded` rules are processed. It sets up no trade route and gives no research. Asked
 *  again as it is done, so not for a unit gone, nor for a city that is no longer one it can trade with
 *  (`tradeCityFor`): taken, or its player now at war. Then nothing is done, and the unit waits. Returns the gold.
 */
const tradeMissionFrom = (unit, city, game, { gold = Gold_1.default, within } = {}) => {
    const treasury = (0, exports.treasuryOf)(unit.player(), game, gold);
    if (unit.destroyed() ||
        treasury === null ||
        (0, exports.tradeCityFor)(unit, city.tile(), game, unit.tile(), { within }) !== city) {
        return 0;
    }
    const amount = (0, exports.tradeMissionAmount)(unit, city, game);
    treasury.add(new (treasury.yield())(amount, 'base-unit-action-great-person:trade-mission'));
    unit.destroy();
    game.rules.process(GreatPersonTraded_1.default, unit, city, amount);
    return amount;
};
exports.tradeMissionFrom = tradeMissionFrom;
/**
 * The order to go on a trade mission: offered to a great person of `kinds` with moves left, towards a city beside it
 *  that it can trade with (`tradeCityFor`), as a Caravan is offered a trade route, so it never enters the city. With
 *  `within`, one that did is offered it there.
 */
const tradeMissionRules = (game, { prefix = 'base-unit-action-great-person', kinds = [GreatMerchant_1.default], ...options } = {}) => [
    new Action_1.Action(`${prefix}:unit/action/trade-mission`, options.within
        ? new Or_1.default(Action_1.isNeighbouringTile, Action_1.isCurrentTile)
        : Action_1.isNeighbouringTile, Action_1.hasMovesLeft, new Criterion_1.default((unit) => kinds.some((Kind) => unit instanceof Kind)), new Criterion_1.default((unit, to, from) => (0, exports.tradeCityFor)(unit, to, game, from, options) !== null), new Effect_1.default((unit, to, from) => new TradeMission_1.default(from, to, unit, game.cities.getByTile(to), game, options))),
];
exports.tradeMissionRules = tradeMissionRules;
/**
 * A `GreatPersonTradeMission` rule for what the rival's city made of its recorded yield over the turns recorded, the
 *  default, for a set's glue to name.
 */
const tradeMissionFromHistory = (game, { prefix = 'base-unit-action-great-person', } = {}) => [
    new GreatPersonTradeMission_1.default(`${prefix}:great-person/trade-mission/history`, new Effect_1.default((unit, city) => (0, exports.tradeMissionHistory)(city, game))),
];
exports.tradeMissionFromHistory = tradeMissionFromHistory;
//# sourceMappingURL=trade.js.map