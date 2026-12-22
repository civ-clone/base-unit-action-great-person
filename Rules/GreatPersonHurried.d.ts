import City from '@civ-clone/core-city/City';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** Processed when `unit`'s `HurryBuild` order has added `shields` to what `city` is building: for notices and the AI. */
export declare class GreatPersonHurried extends Rule<
  [unit: Unit, city: City, shields: number],
  void
> {}
export default GreatPersonHurried;
