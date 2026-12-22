import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import CompleteResearch from './CompleteResearch';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import GreatPersonResearch from './Rules/GreatPersonResearch';
import GreatScientist from '@civ-clone/core-great-person/GreatScientist';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Research from '@civ-clone/core-science/Yields/Research';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';

/** What a great person's research reads of a game. */
export type ResearchGame = Pick<Game, 'playerResearch' | 'rules'>;

/** What is left of the advance `playerResearch` is researching: none while it researches nothing. */
export const whatIsLeftOf = (playerResearch: PlayerResearch): number =>
  playerResearch.researching() === null
    ? 0
    : Math.max(
        0,
        playerResearch.cost().value() - playerResearch.progress().value()
      );

/** How much `unit`'s research adds: the first `GreatPersonResearch` answer that is a number, else `whatIsLeftOf`. */
export const researchAmount = (
  unit: Unit,
  playerResearch: PlayerResearch,
  game: Pick<ResearchGame, 'rules'>
): number =>
  game.rules
    .process(GreatPersonResearch, unit, playerResearch)
    .find(
      (amount: unknown): amount is number =>
        typeof amount === 'number' && Number.isFinite(amount)
    ) ?? whatIsLeftOf(playerResearch);

/**
 * Adds `unit`'s research to its player's (`researchAmount`), which finishes the advance being researched by default,
 *  and uses the unit up. With nothing being researched, or the unit gone, nothing is done. `PlayerResearch#add` does
 *  the rest, as Darwin's Voyage's does: a set that withholds an advance (Civilization's computer players, on
 *  Chieftain) withholds this one too. Returns whether the unit was used.
 */
export const researchFrom = (unit: Unit, game: ResearchGame): boolean => {
  const playerResearch = game.playerResearch.getByPlayer(unit.player());

  if (unit.destroyed() || playerResearch.researching() === null) {
    return false;
  }

  playerResearch.add(
    new Research(
      researchAmount(unit, playerResearch, game),
      'base-unit-action-great-person:research'
    )
  );

  unit.destroy();

  return true;
};

/** Options for `researchRules`. */
export interface ResearchOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** The kinds that research: the Great Scientist without. */
  kinds?: (typeof GreatPerson)[];
}

/**
 * The order to research: offered to a great person of `kinds` on its own tile, with moves left, while its player is
 *  researching an advance. Not while they research nothing: the order would have to ask them to choose an advance first,
 *  and an order's prompt on the page has no way to open the research choice yet, so it isn't offered until one is
 *  chosen, which the game asks for anyway.
 */
export const researchRules = (
  game: ResearchGame,
  {
    prefix = 'base-unit-action-great-person',
    kinds = [GreatScientist],
  }: ResearchOptions = {}
): UnitActionRule[] => [
  new UnitActionRule(
    `${prefix}:unit/action/complete-research`,
    hasMovesLeft,
    isCurrentTile,
    new Criterion((unit: Unit): boolean =>
      kinds.some((Kind): boolean => unit instanceof Kind)
    ),
    new Criterion(
      (unit: Unit): boolean =>
        game.playerResearch.getByPlayer(unit.player()).researching() !== null
    ),
    new Effect(
      (unit: Unit, to: Tile, from: Tile): CompleteResearch =>
        new CompleteResearch(from, to, unit, game.rules, game.playerResearch)
    )
  ),
];

/**
 * A `GreatPersonResearch` rule for what is left of the advance being researched (`whatIsLeftOf`), the default, for a
 *  set's glue to name it.
 */
export const researchWhatIsLeft = ({
  prefix = 'base-unit-action-great-person',
}: Pick<ResearchOptions, 'prefix'> = {}): GreatPersonResearch[] => [
  new GreatPersonResearch(
    `${prefix}:great-person/research/what-is-left`,
    new Effect((unit: Unit, playerResearch: PlayerResearch): number =>
      whatIsLeftOf(playerResearch)
    )
  ),
];
