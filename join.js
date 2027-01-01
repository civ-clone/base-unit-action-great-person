"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.joinedGeneralRules = exports.joinedOf = exports.joinedAsSpecialists = exports.joinedYieldRules = exports.joinedYields = exports.joinRules = exports.joinFrom = exports.joinCityOf = exports.joiningKinds = void 0;
const Action_1 = require("@civ-clone/core-unit/Rules/Action");
const greatPeople_1 = require("@civ-clone/core-great-person/greatPeople");
const Yield_1 = require("@civ-clone/core-city/Rules/Yield");
const Criterion_1 = require("@civ-clone/core-rule/Criterion");
const Effect_1 = require("@civ-clone/core-rule/Effect");
const GreatArtist_1 = require("@civ-clone/core-great-person/GreatArtist");
const GreatEngineer_1 = require("@civ-clone/core-great-person/GreatEngineer");
const GreatGeneral_1 = require("@civ-clone/core-great-person/GreatGeneral");
const GreatMerchant_1 = require("@civ-clone/core-great-person/GreatMerchant");
const GreatPerson_1 = require("@civ-clone/core-great-person/GreatPerson");
const GreatPersonJoined_1 = require("./Rules/GreatPersonJoined");
const GreatPersonJoinedYield_1 = require("./Rules/GreatPersonJoinedYield");
const GreatScientist_1 = require("@civ-clone/core-great-person/GreatScientist");
const JoinAsGreatPerson_1 = require("./JoinAsGreatPerson");
const Low_1 = require("@civ-clone/core-rule/Priorities/Low");
const Created_1 = require("@civ-clone/core-unit/Rules/Created");
const Yield_2 = require("@civ-clone/core-yield/Yield");
const promotions_1 = require("@civ-clone/core-unit-promotion/promotions");
const GreatPersonKinds_1 = require("@civ-clone/core-great-person/GreatPersonKinds");
const JoinedGreatPeople_1 = require("@civ-clone/core-great-person/JoinedGreatPeople");
const hurry_1 = require("./hurry");
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
/** The kinds that can join a city unless a game says otherwise, which one with a Prophet or a Spy does: all five, the General for the veterans it gives its city's new units. */
exports.joiningKinds = [
    GreatScientist_1.default,
    GreatEngineer_1.default,
    GreatMerchant_1.default,
    GreatArtist_1.default,
    GreatGeneral_1.default,
];
/** The city `unit` would join: the one it stands in, if it is its player's. */
const joinCityOf = (unit, game) => (0, hurry_1.hurryCityOf)(unit, game);
exports.joinCityOf = joinCityOf;
/**
 * `unit` joins `city`, the city it stands in, for good: it is counted in the city's saved record of its kind
 *  (core-great-person's `addJoined`) and used up, and then the `GreatPersonJoined` rules are processed. Not for a unit
 *  gone, or a city that isn't the one it stands in or isn't its player's: then nothing is done. Returns whether it
 *  joined.
 */
const joinFrom = (unit, city, game) => {
    if (unit.destroyed() ||
        !(unit instanceof GreatPerson_1.default) ||
        (0, exports.joinCityOf)(unit, game) !== city) {
        return false;
    }
    (0, greatPeople_1.addJoined)(city, unit.constructor, game);
    unit.destroy();
    game.rules.process(GreatPersonJoined_1.default, unit, city);
    return true;
};
exports.joinFrom = joinFrom;
/**
 * The order to join a city for good (`JoinAsGreatPerson`): offered to a great person of `kinds` on its own tile, with
 *  moves left, in one of its player's cities. What those joined add is `joinedYieldRules`', and what a General does
 *  `joinedGeneralRules`'.
 */
const joinRules = (game, { prefix = 'base-unit-action-great-person', kinds = exports.joiningKinds, } = {}) => [
    new Action_1.Action(`${prefix}:unit/action/join-city`, Action_1.hasMovesLeft, Action_1.isCurrentTile, new Criterion_1.default((unit) => kinds.some((Kind) => unit instanceof Kind)), new Criterion_1.default((unit) => (0, exports.joinCityOf)(unit, game) !== null), new Effect_1.default((unit, to, from) => new JoinAsGreatPerson_1.default(from, to, unit, (0, exports.joinCityOf)(unit, game), game))),
];
exports.joinRules = joinRules;
/**
 * What the great people who have joined `city` add to its yields: each kind's `GreatPersonJoinedYield` answers, for as
 *  many of it as have joined, in the order of the kinds' names.
 */
const joinedYields = (city, game) => {
    const known = game.extension(GreatPersonKinds_1.greatPersonKinds);
    return Object.entries((0, greatPeople_1.joinedTo)(city, game)).flatMap(([name, count]) => {
        const Kind = known.named(name);
        if (Kind === null || count <= 0) {
            return [];
        }
        return game.rules
            .process(GreatPersonJoinedYield_1.default, city, Kind, count)
            .flat()
            .filter((answer) => answer instanceof Yield_2.default);
    });
};
exports.joinedYields = joinedYields;
/**
 * The yields of the great people who have joined each city (`joinedYields`), as a plain city `Yield` rule, before any
 *  modifier, so the city's buildings multiply it as they do its specialists' output. They earn no great person points:
 *  only the glue's rules for specialists, Wonders and size do.
 */
const joinedYieldRules = (game, { prefix = 'base-unit-action-great-person', } = {}) => [
    new Yield_1.default(`${prefix}:city/yield/joined-great-people`, 
    // Asked of every city each time its yields are, so a lookup: only a city someone has joined has a record.
    new Criterion_1.default((city) => game.extension(JoinedGreatPeople_1.joinedGreatPeople).getByCity(city) !== null), new Effect_1.default((city) => (0, exports.joinedYields)(city, game))),
];
exports.joinedYieldRules = joinedYieldRules;
/**
 * `GreatPersonJoinedYield` rules giving as much as `specialists` (3 without) specialists of each kind make: `table`'s
 *  rows, each the set's own specialist's yield and output, so a Great Scientist who has joined adds three Scientists'
 *  research.
 */
const joinedAsSpecialists = (table, { prefix = 'base-unit-action-great-person', specialists = 3, } = {}) => table.map(([Kind, YieldType, perSpecialist]) => new GreatPersonJoinedYield_1.default(`${prefix}:great-person/joined-yield/${Kind.name}`, new Criterion_1.default((city, Joined) => Joined === Kind), new Effect_1.default((city, Joined, count) => new YieldType(perSpecialist * specialists * count, `joined:${Kind.name}`))));
exports.joinedAsSpecialists = joinedAsSpecialists;
/** The first of `kinds` of which a great person has joined `city`, or `null`. */
const joinedOf = (city, kinds, game) => {
    var _a;
    const joined = (0, greatPeople_1.joinedTo)(city, game);
    return ((_a = kinds.find((Kind) => { var _a; return ((_a = joined[(0, DataObject_1.typeNameOf)(Kind)]) !== null && _a !== void 0 ? _a : 0) > 0; })) !== null && _a !== void 0 ? _a : null);
};
exports.joinedOf = joinedOf;
/**
 * A unit built in a city a General has joined starts as a veteran: `Veteran` granted through core-unit-promotion's
 *  `grantPromotion`, as a set's Barracks grant it (`building`), with the kind that joined as the source, so an add-on
 *  such as Promotions can give something in its place (experience to the next level). Only a unit that can attack
 *  (not a Settler, a Diplomat or a Caravan), and with a city (not a great person, nor a unit given by an event).
 *  After the set's own rules (`Low`), so one its Barracks have made a veteran already isn't made one twice.
 */
const joinedGeneralRules = (game, { prefix = 'base-unit-action-great-person', Veteran, kinds = [GreatGeneral_1.default], }) => [
    new Created_1.default(`${prefix}:unit/created/joined-general`, new Low_1.default(), new Criterion_1.default((unit) => unit.city() !== null), new Criterion_1.default((unit) => !(unit instanceof GreatPerson_1.default)), new Criterion_1.default((unit) => unit.attack().value() > 0), new Criterion_1.default((unit) => (0, exports.joinedOf)(unit.city(), kinds, game) !== null), new Effect_1.default((unit) => {
        // Asked here, not as a criterion: every rule's criteria are asked before any of their effects run.
        if (game.unitImprovements
            .getByUnit(unit)
            .some((improvement) => improvement instanceof Veteran)) {
            return;
        }
        (0, promotions_1.grantPromotion)(unit, Veteran, 'building', {
            ruleRegistry: game.rules,
            unitImprovementRegistry: game.unitImprovements,
        }, (0, exports.joinedOf)(unit.city(), kinds, game));
    })),
];
exports.joinedGeneralRules = joinedGeneralRules;
//# sourceMappingURL=join.js.map