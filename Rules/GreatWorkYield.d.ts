import City from '@civ-clone/core-city/City';
import Rule from '@civ-clone/core-rule/Rule';
import Yield from '@civ-clone/core-yield/Yield';
/**
 * What the `count` great works made in `city` add to its yields, as a plain city `Yield` (before any modifier, so the
 *  city's buildings multiply it as they do its other yields of that kind). Every answer counts. `greatWorkYieldOf`
 *  gives an amount of one yield for each.
 */
export declare class GreatWorkYield extends Rule<
  [city: City, count: number],
  Yield | Yield[]
> {}
export default GreatWorkYield;
