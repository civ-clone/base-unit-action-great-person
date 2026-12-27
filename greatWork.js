"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.greatWorkYieldOf = exports.registerGreatWorks = exports.greatWorkYields = exports.createGreatWorkFrom = exports.greatWorksIn = exports.greatWorkCityOf = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const CityGreatWorks_1 = require("./CityGreatWorks");
const Destroyed_1 = require("@civ-clone/core-city/Rules/Destroyed");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const CreateGreatWork_1 = require("./CreateGreatWork");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatArtist_1 = require("@civ-clone/core-great-person/GreatArtist");
const GreatPerson_1 = require("@civ-clone/core-great-person/GreatPerson");
const GreatWorkCreated_1 = require("./Rules/GreatWorkCreated");
const GreatWorkYield_1 = require("./Rules/GreatWorkYield");
const Yield_2 = require("@civ-clone/core-yield/Yield");
const hurry_1 = require("./hurry");
/** The city `unit` would make a great work in: the one it stands in, if it is its player's. */
const greatWorkCityOf = (unit, game) => (0, hurry_1.hurryCityOf)(unit, game);
exports.greatWorkCityOf = greatWorkCityOf;
/** How many great works have been made in `city`. */
const greatWorksIn = (city, game) => game.extension(CityGreatWorks_1.cityGreatWorks).count(city);
exports.greatWorksIn = greatWorksIn;
/**
 * `unit` makes a great work in `city`, the city it stands in, for good: it is counted in the city's saved record of
 *  great works and used up, and then the `GreatWorkCreated` rules are processed. Not for a unit gone, one that isn't a
 *  great person, or a city that isn't the one it stands in or isn't its player's: then nothing is done. Returns whether
 *  it made one.
 */
const createGreatWorkFrom = (unit, city, game) => {
    if (unit.destroyed() ||
        !(unit instanceof GreatPerson_1.default) ||
        (0, exports.greatWorkCityOf)(unit, game) !== city) {
        return false;
    }
    game.extension(CityGreatWorks_1.cityGreatWorks).forCity(city).add();
    unit.destroy();
    game.rules.process(GreatWorkCreated_1.default, unit, city);
    return true;
};
exports.createGreatWorkFrom = createGreatWorkFrom;
/**
 * What the great works made in `city` add to its yields: the `GreatWorkYield` answers for as many as have been made.
 */
const greatWorkYields = (city, game) => {
    const count = (0, exports.greatWorksIn)(city, game);
    if (count <= 0) {
        return [];
    }
    return game.rules
        .process(GreatWorkYield_1.default, city, count)
        .flat()
        .filter((answer) => answer instanceof Yield_2.default);
};
exports.greatWorkYields = greatWorkYields;
/**
 * Great works in `game`: the record's class, and the rules for the order to make one for good (`CreateGreatWork`),
 *  offered to a great person of `kinds` on its own tile, with moves left, in one of its player's cities; for what they
 *  add, as a plain city `Yield` rule before any modifier (`GreatWorkYield`, the glue's, such as `greatWorkYieldOf`);
 *  and for losing them with a city destroyed. A city that is taken keeps its great works. Importing this package
 *  registers nothing.
 */
const registerGreatWorks = (game, { prefix = 'base-unit-action-great-person', kinds = [GreatArtist_1.default], } = {}) => {
    game.classes.register(CityGreatWorks_1.default);
    game.rules.register(new Action_1.Action(`${prefix}:unit/action/create-great-work`, Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => kinds.some((Kind) => unit instanceof Kind)), new Criterion_1.default((unit) => (0, exports.greatWorkCityOf)(unit, game) !== null), new Effect_1.default((unit, to, from) => new CreateGreatWork_1.default(from, to, unit, (0, exports.greatWorkCityOf)(unit, game), game))), new Yield_1.default(`${prefix}:city/yield/great-works`, 
    // Asked of every city each time its yields are, so a lookup: only a city with a great work has a record.
    new Criterion_1.default((city) => game.extension(CityGreatWorks_1.cityGreatWorks).getByCity(city) !== null), new Effect_1.default((city) => (0, exports.greatWorkYields)(city, game))), new Destroyed_1.default(`${prefix}:city/destroyed/great-works`, new Effect_1.default((city) => game.extension(CityGreatWorks_1.cityGreatWorks).forget(city))));
};
exports.registerGreatWorks = registerGreatWorks;
/** A `GreatWorkYield` rule giving `perWork` of `YieldType` for each great work made in a city. */
const greatWorkYieldOf = (YieldType, perWork, { prefix = 'base-unit-action-great-person' } = {}) => new GreatWorkYield_1.default(`${prefix}:great-work/yield/${YieldType.name}`, new Effect_1.default((city, count) => new YieldType(perWork * count, 'great-works')));
exports.greatWorkYieldOf = greatWorkYieldOf;
//# sourceMappingURL=greatWork.js.map