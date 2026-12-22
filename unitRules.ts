import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import IgnoresZoneOfControl from '@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import UnitTraits, { unitTraits } from '@civ-clone/core-unit/Rules/UnitTraits';
import { TraitType } from '@civ-clone/core-unit/UnitTrait';
import UnitYield, {
  BaseYield,
  unitYield,
} from '@civ-clone/core-unit/Rules/Yield';

/** Options for `greatPersonUnitRules`. */
export interface UnitRuleOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** Each kind and how far it moves a turn: every kind 1, but the General 2, as a mounted unit. */
  movement?: [typeof GreatPerson, number][];
  /**
   * More traits every great person has, beside `NonCombatant` and `IgnoresZoneOfControl`: none without. Unbribable (base-unit-action-bribe-unit)
   *  and NoHomeCity (base-unit-action-rules), say, where the game has them.
   */
  traits?: TraitType[];
}

/**
 * What a great person is as a unit: it never fights (`NonCombatant`, which also keeps it from costing support or
 *  causing unhappiness in the sets that charge them), so it is lost with a stack that loses; it isn't held up by
 *  others' zones of control (`IgnoresZoneOfControl`), as a Caravan and a Diplomat aren't; and each kind's attack,
 *  defence, movement and sight, as the Civilopedia shows them: 0, 1, its movement and 1. `traits` are any more it has.
 */
export const greatPersonUnitRules = ({
  prefix = 'base-unit-action-great-person',
  movement = [
    [GreatArtist, 1],
    [GreatEngineer, 1],
    [GreatGeneral, 2],
    [GreatMerchant, 1],
    [GreatScientist, 1],
  ],
  traits = [],
}: UnitRuleOptions = {}): (UnitTraits | UnitYield | BaseYield)[] => [
  ...unitTraits(
    `${prefix}:unit/trait`,
    GreatPerson,
    NonCombatant,
    IgnoresZoneOfControl,
    ...traits
  ),
  ...movement.flatMap(([Kind, moves]) => unitYield(Kind, 0, 1, moves, 1)),
];
