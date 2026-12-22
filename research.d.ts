import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonResearch from './Rules/GreatPersonResearch';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Unit from '@civ-clone/core-unit/Unit';
/** What a great person's research reads of a game. */
export type ResearchGame = Pick<Game, 'playerResearch' | 'rules'>;
/** What is left of the advance `playerResearch` is researching: none while it researches nothing. */
export declare const whatIsLeftOf: (playerResearch: PlayerResearch) => number;
/** How much `unit`'s research adds: the first `GreatPersonResearch` answer that is a number, else `whatIsLeftOf`. */
export declare const researchAmount: (
  unit: Unit,
  playerResearch: PlayerResearch,
  game: Pick<ResearchGame, 'rules'>
) => number;
/**
 * Adds `unit`'s research to its player's (`researchAmount`), which finishes the advance being researched by default,
 *  and uses the unit up. With nothing being researched, or the unit gone, nothing is done. `PlayerResearch#add` does
 *  the rest, as Darwin's Voyage's does: a set that withholds an advance (Civilization's computer players, on
 *  Chieftain) withholds this one too. Returns whether the unit was used.
 */
export declare const researchFrom: (unit: Unit, game: ResearchGame) => boolean;
/** Options for `researchRules`. */
export interface ResearchOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** The kinds that research: the Great Scientist without. */
  kinds?: (typeof GreatPerson)[];
}
/**
 * The order to research: offered to a great person of `kinds` on its own tile, with moves left, whether or not its
 *  player is researching an advance. While they research nothing, a page asks them to choose one first (the web
 *  renderer's order window opens the research choice), and the order then finishes the advance chosen; given with
 *  nothing chosen, it does nothing and keeps the great person (`CompleteResearch`).
 */
export declare const researchRules: (
  game: ResearchGame,
  { prefix, kinds }?: ResearchOptions
) => UnitActionRule[];
/**
 * A `GreatPersonResearch` rule for what is left of the advance being researched (`whatIsLeftOf`), the default, for a
 *  set's glue to name it.
 */
export declare const researchWhatIsLeft: ({
  prefix,
}?: Pick<ResearchOptions, 'prefix'>) => GreatPersonResearch[];
