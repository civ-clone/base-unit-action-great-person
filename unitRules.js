"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.greatPersonUnitRules = void 0;
const Kinds_1 = require("@civ-clone/core-great-person/Kinds");
const GreatPerson_1 = require("@civ-clone/core-great-person/GreatPerson");
const IgnoresZoneOfControl_1 = require("@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl");
const NonCombatant_1 = require("@civ-clone/base-unit-trait-non-combatant/NonCombatant");
const UnitTraits_1 = require("@civ-clone/core-unit/Rules/UnitTraits");
const Yield_1 = require("@civ-clone/core-unit/Rules/Yield");
/**
 * What a great person is as a unit: it never fights (`NonCombatant`, which also keeps it from costing support or
 *  causing unhappiness in the sets that charge them), so it is lost with a stack that loses; it isn't held up by
 *  others' zones of control (`IgnoresZoneOfControl`), as a Caravan and a Diplomat aren't; and each kind's attack,
 *  defence, movement and sight, as the Civilopedia shows them: 0, 1, its movement and 1. `traits` are any more it has.
 */
const greatPersonUnitRules = ({ prefix = 'base-unit-action-great-person', movement = [
    [Kinds_1.GreatArtist, 1],
    [Kinds_1.GreatEngineer, 1],
    [Kinds_1.GreatGeneral, 2],
    [Kinds_1.GreatMerchant, 1],
    [Kinds_1.GreatScientist, 1],
], traits = [], } = {}) => [
    ...(0, UnitTraits_1.unitTraits)(`${prefix}:unit/trait`, GreatPerson_1.default, NonCombatant_1.default, IgnoresZoneOfControl_1.default, ...traits),
    ...movement.flatMap(([Kind, moves]) => (0, Yield_1.unitYield)(Kind, 0, 1, moves, 1)),
];
exports.greatPersonUnitRules = greatPersonUnitRules;
//# sourceMappingURL=unitRules.js.map