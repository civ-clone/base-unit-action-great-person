import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How much research `unit`'s `CompleteResearch` order adds to `playerResearch`, its player's. The first answer that
 *  is a number counts; with none, what is left of the advance being researched, so it is finished whatever the set's
 *  costs (`whatIsLeft`).
 */
export declare class GreatPersonResearch extends Rule<
  [unit: Unit, playerResearch: PlayerResearch],
  number
> {}
export default GreatPersonResearch;
