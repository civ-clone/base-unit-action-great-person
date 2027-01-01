import {
  Action as UnitActionRule,
  hasMovesLeft,
  isCurrentTile,
} from '@civ-clone/core-unit/Rules/Action';
import { GreatArtist, GreatGeneral } from '@civ-clone/core-great-person/Kinds';
import {
  lengthOf,
  requirementOf,
  startGoldenAge,
} from '@civ-clone/base-golden-age/goldenAge';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import { GREAT_PEOPLE } from '@civ-clone/base-golden-age/causes';
import GreatPerson from '@civ-clone/core-great-person/GreatPerson';
import StartGoldenAge from './StartGoldenAge';
import Tile from '@civ-clone/core-world/Tile';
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
export const worthOf = (
  unit: Unit,
  worth: [typeof GreatPerson, number][] = [[GreatArtist, 2]]
): number => worth.find(([Kind]): boolean => unit instanceof Kind)?.[1] ?? 1;

/** Whether `unit` can take part in a golden age: a great person of none of `excluded`. */
export const takesPart =
  (excluded: (typeof GreatPerson)[] = [GreatGeneral]) =>
  (unit: Unit): boolean =>
    unit instanceof GreatPerson &&
    !excluded.some((Kind): boolean => unit instanceof Kind);

/** `unit`'s player's other great people on its tile that can take part (`uses`) and have moves left, as the game lists them. */
export const othersBeside = (
  unit: Unit,
  game: Pick<Game, 'units'>,
  uses: (unit: Unit) => boolean
): Unit[] =>
  game.units
    .getByTile(unit.tile())
    .filter(
      (other: Unit): boolean =>
        other !== unit &&
        !other.destroyed() &&
        other.player() === unit.player() &&
        other.moves().value() > 0 &&
        uses(other)
    );

/**
 * The great people a golden age started by `unit` uses: `unit` and the fewest of its player's others on its tile that
 *  reach `requirement` with it. Of as few, those with the fewest Artists (any kind worth more than one, by `worth`),
 *  then those worth least, so no more is used than needed. `null` where they don't reach it.
 */
export const chooseFor = (
  unit: Unit,
  others: Unit[],
  requirement: number,
  worth: (unit: Unit) => number
): Unit[] | null => {
  const needed = requirement - worth(unit);

  if (needed <= 0) {
    return [unit];
  }

  // Stable, so of those worth as much, the game's order stays: the ones worth one, then the rest, most worth first.
  const ones = others.filter((other: Unit): boolean => worth(other) <= 1),
    more = others
      .filter((other: Unit): boolean => worth(other) > 1)
      .sort((a: Unit, b: Unit): number => worth(b) - worth(a)),
    sumOf = (units: Unit[]): number =>
      units.reduce(
        (total: number, other: Unit): number => total + worth(other),
        0
      );
  let best: Unit[] | null = null;

  // For each number of others, and of them how many are worth more than one, the most a set of that shape is worth
  //  is its most valuable choice: so the first shape that reaches the requirement is the fewest, then the fewest
  //  Artists. Of that shape, the Artists worth least that still reach it are taken.
  for (let count = 1; count <= others.length && best === null; count++) {
    for (
      let artists = Math.max(0, count - ones.length);
      artists <= Math.min(count, more.length) && best === null;
      artists++
    ) {
      const plain = ones.slice(0, count - artists),
        fromPlain = sumOf(plain);

      if (fromPlain + sumOf(more.slice(0, artists)) < needed) {
        continue;
      }

      // The cheapest run of `artists` of them, from the least worth, that still reaches it.
      for (let offset = more.length - artists; offset >= 0; offset--) {
        const chosen = more.slice(offset, offset + artists);

        if (fromPlain + sumOf(chosen) >= needed) {
          best = [...plain, ...chosen];

          break;
        }
      }
    }
  }

  return best === null ? null : [unit, ...best];
};

/** `chooseFor` of `unit` and the others beside it, as a choice. */
export const chooseBeside =
  (
    game: Pick<Game, 'units'>,
    worth: (unit: Unit) => number
  ): GreatPeopleChoice =>
  (unit, requirement, uses) =>
    chooseFor(unit, othersBeside(unit, game, uses), requirement, worth);

/**
 * Starts a golden age from great people with `unit` (`GREAT_PEOPLE`, counted as theirs), using up those
 *  `choose` picks, if they are enough for its player's requirement. Returns whether it did.
 */
export const goldenAgeFrom = (
  unit: Unit,
  game: GoldenAgeOrderGame,
  { choose, uses }: GoldenAgeParties
): boolean => {
  if (unit.destroyed() || !uses(unit)) {
    return false;
  }

  const chosen = choose(unit, requirementOf(unit.player(), game), uses);

  if (chosen === null || !startGoldenAge(unit.player(), GREAT_PEOPLE, game)) {
    return false;
  }

  chosen.forEach((greatPerson: Unit): void => greatPerson.destroy());

  return true;
};

/**
 * The order to start a golden age: offered to a great person that takes part (any but the General), on its own tile,
 *  with moves left, when its player's great people there are enough for their requirement (an Artist counting as
 *  two), or those `choose` finds, and a golden age has a length.
 */
export const goldenAgeRules = (
  game: GoldenAgeOrderGame,
  {
    prefix = 'base-unit-action-great-person',
    excluded = [GreatGeneral],
    worth = [[GreatArtist, 2]],
    choose = chooseBeside(game, (unit: Unit): number => worthOf(unit, worth)),
  }: GoldenAgeOrderOptions = {}
): UnitActionRule[] => {
  const options: GoldenAgeParties = { choose, uses: takesPart(excluded) };

  return [
    new UnitActionRule(
      `${prefix}:unit/action/start-golden-age`,
      hasMovesLeft,
      isCurrentTile,
      new Criterion((unit: Unit): boolean => options.uses(unit)),
      new Criterion(
        (unit: Unit): boolean =>
          lengthOf(unit.player(), GREAT_PEOPLE, game) !== null
      ),
      new Criterion(
        (unit: Unit): boolean =>
          choose(unit, requirementOf(unit.player(), game), options.uses) !==
          null
      ),
      new Effect(
        (unit: Unit, to: Tile, from: Tile): StartGoldenAge =>
          new StartGoldenAge(from, to, unit, game, options)
      )
    ),
  ];
};
