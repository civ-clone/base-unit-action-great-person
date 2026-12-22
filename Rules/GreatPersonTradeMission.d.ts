import City from '@civ-clone/core-city/City';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How much gold `unit`'s `TradeMission` to `city`, a rival's, brings its player. The first answer that is a number
 *  counts; with none, what `city` made of its recorded yield over its recorded turns (`tradeMissionHistory`).
 */
export declare class GreatPersonTradeMission extends Rule<
  [unit: Unit, city: City],
  number
> {}
export default GreatPersonTradeMission;
