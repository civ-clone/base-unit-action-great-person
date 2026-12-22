import City from '@civ-clone/core-city/City';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import Rule from '@civ-clone/core-rule/Rule';
import Yield from '@civ-clone/core-yield/Yield';
/**
 * What `count` great people of `Kind` who have joined `city` add to its yields, as a plain city `Yield` (before any
 *  modifier, so the city's buildings multiply it as they do specialists' output). Every answer counts.
 *  `joinedAsSpecialists` gives as much as three specialists of each kind make.
 */
export declare class GreatPersonJoinedYield extends Rule<
  [city: City, Kind: typeof GreatPerson, count: number],
  Yield | Yield[]
> {}
export default GreatPersonJoinedYield;
