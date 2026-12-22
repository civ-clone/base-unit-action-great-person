"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hurryBySize = exports.hurryWhatIsLeft = exports.hurryRules = exports.hurryFrom = exports.fullHurry = exports.hurryAmount = exports.hurryCityOf = exports.leftToBuild = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatEngineer_1 = require("@civ-clone/core-great-person/GreatEngineer");
const GreatPersonHurried_1 = require("./Rules/GreatPersonHurried");
const GreatPersonHurry_1 = require("./Rules/GreatPersonHurry");
const HurryBuild_1 = require("./HurryBuild");
const Production_1 = require("@civ-clone/base-terrain-yield-production/Production");
/** What is left to build in `city`: none while it builds nothing. */
const leftToBuild = (city, game) => {
    const cityBuild = game.cityBuilds.getByCity(city);
    return cityBuild.building() === null ? 0 : Math.max(0, cityBuild.remaining());
};
exports.leftToBuild = leftToBuild;
/** The city `unit` stands in, if it is its player's: the only one it can hurry. */
const hurryCityOf = (unit, game) => {
    const city = game.cities.getByTile(unit.tile());
    return city !== null && !city.destroyed() && city.player() === unit.player()
        ? city
        : null;
};
exports.hurryCityOf = hurryCityOf;
/**
 * How many shields `unit` adds to what `city` is building: the first `GreatPersonHurry` answer that is a number, else
 *  what is left, and never more than what is left (`leftToBuild`), nor less than none.
 */
const hurryAmount = (unit, city, game) => {
    var _a;
    const left = (0, exports.leftToBuild)(city, game);
    return Math.max(0, Math.min(left, (_a = (0, exports.fullHurry)(unit, city, game)) !== null && _a !== void 0 ? _a : left));
};
exports.hurryAmount = hurryAmount;
/**
 * What `unit` would add to `city`'s build were there no less than that left: the first `GreatPersonHurry` answer that
 *  is a number, never less than none, or `null` with none (when it adds whatever is left). For a computer player
 *  weighing a small build against the great person's worth.
 */
const fullHurry = (unit, city, game) => {
    const answer = game.rules
        .process(GreatPersonHurry_1.default, unit, city)
        .find((amount) => typeof amount === 'number' && Number.isFinite(amount));
    return answer === undefined ? null : Math.max(0, answer);
};
exports.fullHurry = fullHurry;
/**
 * Adds `unit`'s shields (`hurryAmount`) to what `city` is building, with `CityBuild#add`, as the Caravan's are, and
 *  uses the unit up; then the `GreatPersonHurried` rules are processed. Not for a unit gone, a city that isn't the one
 *  it stands in or isn't its player's, nor while the city builds nothing or has nothing left to build: then nothing is
 *  done, and the unit waits. Nothing else is special: changing what is built afterwards keeps the shields or not as
 *  the set's own rules have it, and several great people can hurry the same build. Returns the shields added.
 */
const hurryFrom = (unit, city, game, { production = Production_1.default } = {}) => {
    if (unit.destroyed() || (0, exports.hurryCityOf)(unit, game) !== city) {
        return 0;
    }
    const shields = (0, exports.hurryAmount)(unit, city, game);
    if (shields <= 0) {
        return 0;
    }
    game.cityBuilds
        .getByCity(city)
        .add(new production(shields, 'base-unit-action-great-person:hurry'));
    unit.destroy();
    game.rules.process(GreatPersonHurried_1.default, unit, city, shields);
    return shields;
};
exports.hurryFrom = hurryFrom;
/**
 * The order to hurry a build: offered to a great person of `kinds` on its own tile, with moves left, in one of its
 *  player's cities that is building something with something left to build.
 */
const hurryRules = (game, { prefix = 'base-unit-action-great-person', kinds = [GreatEngineer_1.default], ...options } = {}) => [
    new Action_1.Action(`${prefix}:unit/action/hurry-build`, Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => kinds.some((Kind) => unit instanceof Kind)), new Criterion_1.default((unit) => {
        const city = (0, exports.hurryCityOf)(unit, game);
        return city !== null && (0, exports.hurryAmount)(unit, city, game) > 0;
    }), new Effect_1.default((unit, to, from) => new HurryBuild_1.default(from, to, unit, (0, exports.hurryCityOf)(unit, game), game, options))),
];
exports.hurryRules = hurryRules;
/** A `GreatPersonHurry` rule for what is left to build, the default, for a set's glue to name. */
const hurryWhatIsLeft = (game, { prefix = 'base-unit-action-great-person', } = {}) => [
    new GreatPersonHurry_1.default(`${prefix}:great-person/hurry/what-is-left`, new Effect_1.default((unit, city) => (0, exports.leftToBuild)(city, game))),
];
exports.hurryWhatIsLeft = hurryWhatIsLeft;
/**
 * A `GreatPersonHurry` rule for `base` shields and `perSize` more for each of the city's size, as Civilization V's
 *  Great Engineer has (300 + 30 × size there): never more than what is left, as every answer.
 */
const hurryBySize = (game, { prefix = 'base-unit-action-great-person', base, perSize, }) => [
    new GreatPersonHurry_1.default(`${prefix}:great-person/hurry/by-size`, new Effect_1.default((unit, city) => base + perSize * game.cityGrowth.getByCity(city).size())),
];
exports.hurryBySize = hurryBySize;
//# sourceMappingURL=hurry.js.map