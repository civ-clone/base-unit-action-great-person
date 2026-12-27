import City from '@civ-clone/core-city/City';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** Processed when `unit` has made a great work in `city` (`CreateGreatWork`), used up by then: for notices and the AI. */
export declare class GreatWorkCreated extends Rule<
  [unit: Unit, city: City],
  void
> {}
export default GreatWorkCreated;
