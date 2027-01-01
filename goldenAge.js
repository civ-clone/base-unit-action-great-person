"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.goldenAgeRules = exports.goldenAgeFrom = exports.chooseBeside = exports.chooseFor = exports.othersBeside = exports.takesPart = exports.worthOf = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Kinds_1 = require("@civ-clone/core-great-person/Kinds");
const goldenAge_1 = require("@civ-clone/base-golden-age/goldenAge");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const causes_1 = require("@civ-clone/base-golden-age/causes");
const GreatPerson_1 = require("@civ-clone/core-great-person/GreatPerson");
const StartGoldenAge_1 = require("./StartGoldenAge");
/** How `unit` counts towards a golden age with `worth`: the first kind it is, else 1. */
const worthOf = (unit, worth = [[Kinds_1.GreatArtist, 2]]) => { var _a, _b; return (_b = (_a = worth.find(([Kind]) => unit instanceof Kind)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : 1; };
exports.worthOf = worthOf;
/** Whether `unit` can take part in a golden age: a great person of none of `excluded`. */
const takesPart = (excluded = [Kinds_1.GreatGeneral]) => (unit) => unit instanceof GreatPerson_1.default &&
    !excluded.some((Kind) => unit instanceof Kind);
exports.takesPart = takesPart;
/** `unit`'s player's other great people on its tile that can take part (`uses`) and have moves left, as the game lists them. */
const othersBeside = (unit, game, uses) => game.units
    .getByTile(unit.tile())
    .filter((other) => other !== unit &&
    !other.destroyed() &&
    other.player() === unit.player() &&
    other.moves().value() > 0 &&
    uses(other));
exports.othersBeside = othersBeside;
/**
 * The great people a golden age started by `unit` uses: `unit` and the fewest of its player's others on its tile that
 *  reach `requirement` with it. Of as few, those with the fewest Artists (any kind worth more than one, by `worth`),
 *  then those worth least, so no more is used than needed. `null` where they don't reach it.
 */
const chooseFor = (unit, others, requirement, worth) => {
    const needed = requirement - worth(unit);
    if (needed <= 0) {
        return [unit];
    }
    // Stable, so of those worth as much, the game's order stays: the ones worth one, then the rest, most worth first.
    const ones = others.filter((other) => worth(other) <= 1), more = others
        .filter((other) => worth(other) > 1)
        .sort((a, b) => worth(b) - worth(a)), sumOf = (units) => units.reduce((total, other) => total + worth(other), 0);
    let best = null;
    // For each number of others, and of them how many are worth more than one, the most a set of that shape is worth
    //  is its most valuable choice: so the first shape that reaches the requirement is the fewest, then the fewest
    //  Artists. Of that shape, the Artists worth least that still reach it are taken.
    for (let count = 1; count <= others.length && best === null; count++) {
        for (let artists = Math.max(0, count - ones.length); artists <= Math.min(count, more.length) && best === null; artists++) {
            const plain = ones.slice(0, count - artists), fromPlain = sumOf(plain);
            if (fromPlain + sumOf(more.slice(0, artists)) < needed) {
                continue;
            }
            // The cheapest run of `artists` of them, from the least worth, that still reaches it.
            for (let offset = more.length - artists; offset >= 0; offset--) {
                const chosen = more.slice(offset, offset + artists);
                if (fromPlain + sumOf(chosen) >= needed) {
                    best = [...plain, ...chosen];
                    break;
                }
            }
        }
    }
    return best === null ? null : [unit, ...best];
};
exports.chooseFor = chooseFor;
/** `chooseFor` of `unit` and the others beside it, as a choice. */
const chooseBeside = (game, worth) => (unit, requirement, uses) => (0, exports.chooseFor)(unit, (0, exports.othersBeside)(unit, game, uses), requirement, worth);
exports.chooseBeside = chooseBeside;
/**
 * Starts a golden age from great people with `unit` (`GREAT_PEOPLE`, counted as theirs), using up those
 *  `choose` picks, if they are enough for its player's requirement. Returns whether it did.
 */
const goldenAgeFrom = (unit, game, { choose, uses }) => {
    if (unit.destroyed() || !uses(unit)) {
        return false;
    }
    const chosen = choose(unit, (0, goldenAge_1.requirementOf)(unit.player(), game), uses);
    if (chosen === null || !(0, goldenAge_1.startGoldenAge)(unit.player(), causes_1.GREAT_PEOPLE, game)) {
        return false;
    }
    chosen.forEach((greatPerson) => greatPerson.destroy());
    return true;
};
exports.goldenAgeFrom = goldenAgeFrom;
/**
 * The order to start a golden age: offered to a great person that takes part (any but the General), on its own tile,
 *  with moves left, when its player's great people there are enough for their requirement (an Artist counting as
 *  two), or those `choose` finds, and a golden age has a length.
 */
const goldenAgeRules = (game, { prefix = 'base-unit-action-great-person', excluded = [Kinds_1.GreatGeneral], worth = [[Kinds_1.GreatArtist, 2]], choose = (0, exports.chooseBeside)(game, (unit) => (0, exports.worthOf)(unit, worth)), } = {}) => {
    const options = { choose, uses: (0, exports.takesPart)(excluded) };
    return [
        new Action_1.Action(`${prefix}:unit/action/start-golden-age`, Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => options.uses(unit)), new Criterion_1.default((unit) => (0, goldenAge_1.lengthOf)(unit.player(), causes_1.GREAT_PEOPLE, game) !== null), new Criterion_1.default((unit) => choose(unit, (0, goldenAge_1.requirementOf)(unit.player(), game), options.uses) !==
            null), new Effect_1.default((unit, to, from) => new StartGoldenAge_1.default(from, to, unit, game, options))),
    ];
};
exports.goldenAgeRules = goldenAgeRules;
//# sourceMappingURL=goldenAge.js.map