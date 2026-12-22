import Rule from '@civ-clone/core-rule/Rule';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * Processed when `unit` has built `improvement`, a great tile improvement (`BuildGreatImprovement`), used up by then:
 *  for notices and the AI.
 */
export declare class GreatImprovementBuilt extends Rule<
  [unit: Unit, improvement: TileImprovement],
  void
> {}
export default GreatImprovementBuilt;
