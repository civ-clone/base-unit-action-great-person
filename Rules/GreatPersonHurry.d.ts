import City from '@civ-clone/core-city/City';
import Rule from '@civ-clone/core-rule/Rule';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * How many shields `unit`'s `HurryBuild` order adds to what `city` is building. The first answer that is a number
 *  counts; with none, what is left to build (`hurryWhatIsLeft`). Never more than what is left, whatever the answer.
 */
export declare class GreatPersonHurry extends Rule<
  [unit: Unit, city: City],
  number
> {}
export default GreatPersonHurry;
