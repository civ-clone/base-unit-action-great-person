import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import UnitTraits from '@civ-clone/core-unit/Rules/UnitTraits';
import { TraitType } from '@civ-clone/core-unit/UnitTrait';
import UnitYield, { BaseYield } from '@civ-clone/core-unit/Rules/Yield';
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
export declare const greatPersonUnitRules: ({
  prefix,
  movement,
  traits,
}?: UnitRuleOptions) => (UnitTraits | UnitYield | BaseYield)[];
