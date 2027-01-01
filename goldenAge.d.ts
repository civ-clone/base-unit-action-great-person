import { Action as UnitActionRule } from '@civ-clone/core-unit/Rules/Action';
import Game from '@civ-clone/core-game/Game';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import Unit from '@civ-clone/core-unit/Unit';
/** What starting a golden age with great people reads of a game. */
export type GoldenAgeOrderGame = Pick<
  Game,
  'extension' | 'pendingEffects' | 'rules' | 'turn' | 'units'
>;
/** Options for `goldenAgeRules`. */
export interface GoldenAgeOrderOptions {
  /** The rules' ids start `<prefix>:`. `base-unit-action-great-person` without. */
  prefix?: string;
  /** The kinds that never take part: the General without. */
  excluded?: (typeof GreatPerson)[];
  /** What each kind counts for towards the requirement: an Artist 2 without, any other 1. Not asked with `choose`. */
  worth?: [typeof GreatPerson, number][];
  /**
   * Who starts one with `unit`, for a game that doesn't go by who is beside it: `unit` and whoever else it uses, or
   *  `null` for not enough. `chooseFor`, of those on its tile, without.
   */
  choose?: GreatPeopleChoice;
}
/**
 * Who a golden age started by `unit` uses, where its player needs `requirement`: `unit` and the others, or `null` where
 *  there aren't enough. `uses` is who can take part. All of them are used up, so it leaves out any that are gone, or are
 *  another player's.
 */
export type GreatPeopleChoice = (
  unit: Unit,
  requirement: number,
  uses: (unit: Unit) => boolean
) => Unit[] | null;
/** What a golden age's order goes by: who can take part, and who it uses. */
export interface GoldenAgeParties {
  choose: GreatPeopleChoice;
  uses: (unit: Unit) => boolean;
}
/** How `unit` counts towards a golden age with `worth`: the first kind it is, else 1. */
export declare const worthOf: (
  unit: Unit,
  worth?: [typeof GreatPerson, number][]
) => number;
/** Whether `unit` can take part in a golden age: a great person of none of `excluded`. */
export declare const takesPart: (
  excluded?: (typeof GreatPerson)[]
) => (unit: Unit) => boolean;
/** `unit`'s player's other great people on its tile that can take part (`uses`) and have moves left, as the game lists them. */
export declare const othersBeside: (
  unit: Unit,
  game: Pick<Game, 'units'>,
  uses: (unit: Unit) => boolean
) => Unit[];
/**
 * The great people a golden age started by `unit` uses: `unit` and the fewest of its player's others on its tile that
 *  reach `requirement` with it. Of as few, those with the fewest Artists (any kind worth more than one, by `worth`),
 *  then those worth least, so no more is used than needed. `null` where they don't reach it.
 */
export declare const chooseFor: (
  unit: Unit,
  others: Unit[],
  requirement: number,
  worth: (unit: Unit) => number
) => Unit[] | null;
/** `chooseFor` of `unit` and the others beside it, as a choice. */
export declare const chooseBeside: (
  game: Pick<Game, 'units'>,
  worth: (unit: Unit) => number
) => GreatPeopleChoice;
/**
 * Starts a golden age from great people with `unit` (`GREAT_PEOPLE`, counted as theirs), using up those
 *  `choose` picks, if they are enough for its player's requirement. Returns whether it did.
 */
export declare const goldenAgeFrom: (
  unit: Unit,
  game: GoldenAgeOrderGame,
  { choose, uses }: GoldenAgeParties
) => boolean;
/**
 * The order to start a golden age: offered to a great person that takes part (any but the General), on its own tile,
 *  with moves left, when its player's great people there are enough for their requirement (an Artist counting as
 *  two), or those `choose` finds, and a golden age has a length.
 */
export declare const goldenAgeRules: (
  game: GoldenAgeOrderGame,
  { prefix, excluded, worth, choose }?: GoldenAgeOrderOptions
) => UnitActionRule[];
