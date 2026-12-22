import City from '@civ-clone/core-city/City';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/** Processed when `unit` has joined `city` for good (`JoinAsGreatPerson`), used up by then: for notices and the AI. */
export declare class GreatPersonJoined extends Rule<
  [unit: Unit, city: City],
  void
> {}
export default GreatPersonJoined;
