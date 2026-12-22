import {
  PlayerResearchRegistry,
  instance as playerResearchRegistryInstance,
} from '@civ-clone/core-science/PlayerResearchRegistry';
import {
  RuleRegistry,
  instance as ruleRegistryInstance,
} from '@civ-clone/core-rule/RuleRegistry';
import Action from '@civ-clone/core-unit/Action';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import { researchFrom } from './research';

/**
 * A great person's research: what its `GreatPersonResearch` rules say is added to its player's research, which
 *  finishes the advance being researched by default, as Darwin's Voyage does, and the great person is used up. With
 *  nothing being researched, nothing is done, and the great person waits.
 */
export class CompleteResearch extends Action {
  static readonly transient = ['_playerResearchRegistry'];
  private _playerResearchRegistry: PlayerResearchRegistry;

  constructor(
    from: Tile,
    to: Tile,
    unit: Unit,
    ruleRegistry: RuleRegistry = ruleRegistryInstance,
    playerResearchRegistry: PlayerResearchRegistry = playerResearchRegistryInstance
  ) {
    super(from, to, unit, ruleRegistry);

    this._playerResearchRegistry = playerResearchRegistry;
  }

  forUnit(unit: Unit): CompleteResearch {
    return new CompleteResearch(
      this.from(),
      this.to(),
      unit,
      this.ruleRegistry(),
      this._playerResearchRegistry
    );
  }

  perform(): void {
    researchFrom(this.unit(), {
      playerResearch: this._playerResearchRegistry,
      rules: this.ruleRegistry(),
    });
  }
}

export default CompleteResearch;
