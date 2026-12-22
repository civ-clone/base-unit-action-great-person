import { PlayerResearchRegistry } from '@civ-clone/core-science/PlayerResearchRegistry';
import { RuleRegistry } from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
/**
 * A great person's research: what its `GreatPersonResearch` rules say is added to its player's research, which
 *  finishes the advance being researched by default, as Darwin's Voyage does, and the great person is used up. With
 *  nothing being researched, nothing is done, and the great person waits.
 */
export declare class CompleteResearch extends Action {
  static readonly transient: string[];
  private _playerResearchRegistry;
  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    ruleRegistry?: RuleRegistry,
    playerResearchRegistry?: PlayerResearchRegistry
  );
  forUnit(unit: Unit): CompleteResearch;
  perform(): void;
}
export default CompleteResearch;
