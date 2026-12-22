import City from '@civ-clone/core-city/City';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** Processed when `unit`'s `TradeMission` to `city` has brought its player `gold`: for notices and the AI. */
export declare class GreatPersonTraded extends Rule<
  [unit: Unit, city: City, gold: number],
  void
> {}
export default GreatPersonTraded;
