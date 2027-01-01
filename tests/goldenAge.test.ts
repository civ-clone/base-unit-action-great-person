import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import {
  goldenAgeLength,
  greatPeopleRequirement,
} from '@civ-clone/base-golden-age/styles';
import {
  inGoldenAge,
  registerGoldenAges,
  requirementOf,
} from '@civ-clone/base-golden-age/goldenAge';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Effect from '@civ-clone/core-rule/Effect';
import { GREAT_PEOPLE } from '@civ-clone/base-golden-age/causes';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import Player from '@civ-clone/core-player/Player';
import StartGoldenAge from '../StartGoldenAge';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import { GoldenAgeOrderOptions, goldenAgeRules } from '../goldenAge';
import { goldenAgesStarted } from '@civ-clone/base-golden-age/GoldenAgesStarted';

class Testers extends Civilization {}

const setUp = (options: GoldenAgeOrderOptions = {}) => {
  const game = new Game(),
    world = new World(new Generator(2, 1)),
    tile = new Tile(0, 0, new Terrain(), world),
    other = new Tile(1, 0, new Terrain(), world),
    player = new Player(game.rules),
    rival = new Player(game.rules),
    unit = (
      Kind: typeof Unit = GreatScientist,
      on: Tile = tile,
      of: Player = player
    ): Unit => {
      const created = new Kind(null, of, on, game.rules);

      created.moves().set(1);
      game.units.register(created);

      return created;
    },
    startOf = (of: Unit): StartGoldenAge | undefined =>
      of
        .actions(of.tile())
        .find(
          (action): action is StartGoldenAge => action instanceof StartGoldenAge
        ),
    // The requirement, as if `count` golden ages from great people had been started.
    started = (count: number): void => {
      for (let i = 0; i < count; i++) {
        game.extension(goldenAgesStarted).forPlayer(player).add(GREAT_PEOPLE);
      }
    };

  player.setCivilization(new Testers());
  rival.setCivilization(new Testers());
  registerGoldenAges(game, { prefix: 'test' });
  game.rules.register(
    // The set's own: a unit destroyed is marked so.
    new UnitDestroyed(new Effect((unit: Unit): void => unit.setDestroyed())),
    ...goldenAgeLength(8, { prefix: 'test' }),
    ...greatPeopleRequirement(game, { prefix: 'test' }),
    ...goldenAgeRules(game, { prefix: 'test', ...options })
  );

  return { game, other, player, rival, started, startOf, tile, unit };
};

describe('StartGoldenAge', (): void => {
  it('should be offered to one great person, for the first, and use it up', (): void => {
    const { game, player, startOf, unit } = setUp(),
      engineer = unit(GreatEngineer);

    startOf(engineer)!.perform();

    expect(engineer.destroyed()).to.true;
    expect(inGoldenAge(player, game)).to.true;
    expect(
      game.extension(goldenAgesStarted).count(player, GREAT_PEOPLE)
    ).to.equal(1);
    expect(requirementOf(player, game)).to.equal(2);
  });

  it('should never be offered to a General, nor count one, nor one without moves', (): void => {
    const { started, startOf, unit } = setUp(),
      general = unit(GreatGeneral),
      scientist = unit(GreatScientist);

    expect(startOf(general)).to.undefined;

    started(1);
    // Two needed: the General doesn't count.
    expect(startOf(scientist)).to.undefined;

    const alone = setUp(),
      tired = alone.unit(GreatScientist);

    tired.moves().set(0);
    expect(alone.startOf(tired)).to.undefined;
  });

  it('should need 2 great people for the second, on the same tile and of the same player', (): void => {
    const { other, rival, started, startOf, unit } = setUp(),
      scientist = unit(GreatScientist);

    started(1);
    unit(GreatMerchant, other);
    unit(GreatMerchant, undefined, rival);
    expect(startOf(scientist)).to.undefined;

    const merchant = unit(GreatMerchant);

    expect(startOf(scientist)).to.instanceOf(StartGoldenAge);
    startOf(scientist)!.perform();
    expect(scientist.destroyed()).to.true;
    expect(merchant.destroyed()).to.true;
  });

  it('should use whoever the game chooses, and be offered only when that is enough', (): void => {
    const { other, started, startOf, unit } = setUp({
        // Two of a kind, wherever they are.
        choose: (one, requirement, uses) => {
          const same = units.filter(
            (each) => uses(each) && each.constructor === one.constructor
          );

          return same.length < requirement ? null : same.slice(0, requirement);
        },
      }),
      units: Unit[] = [];

    started(1);
    units.push(unit(GreatScientist), unit(GreatMerchant));

    const [scientist, merchant] = units;

    expect(startOf(scientist)).to.undefined;

    const far = unit(GreatScientist, other);

    units.push(far);
    startOf(scientist)!.perform();

    expect([scientist, far].every((each) => each.destroyed())).to.true;
    expect(merchant.destroyed()).to.false;
  });

  it('should count an Artist as two, alone', (): void => {
    const { started, startOf, unit } = setUp(),
      artist = unit(GreatArtist);

    started(1);
    startOf(artist)!.perform();

    expect(artist.destroyed()).to.true;
  });

  it('should use the Artists last, and no more than needed', (): void => {
    const { started, startOf, unit } = setUp(),
      scientist = unit(GreatScientist),
      artist = unit(GreatArtist),
      engineer = unit(GreatEngineer),
      merchant = unit(GreatMerchant);

    started(1);
    startOf(scientist)!.perform();

    expect(scientist.destroyed()).to.true;
    expect(engineer.destroyed()).to.true;
    expect(artist.destroyed()).to.false;
    expect(merchant.destroyed()).to.false;
  });

  it('should go over the requirement only when it must, with an Artist', (): void => {
    const { started, startOf, unit } = setUp(),
      artist = unit(GreatArtist),
      another = unit(GreatArtist),
      scientist = unit(GreatScientist);

    // Three needed: the Artist and the Scientist, not the second Artist.
    started(2);
    startOf(artist)!.perform();

    expect([artist, scientist, another].map((one) => one.destroyed())).to.eql([
      true,
      true,
      false,
    ]);

    // Then an Artist and an Artist, 4, as no single other is left.
    const third = unit(GreatArtist);

    startOf(another)!.perform();
    expect([another, third].map((one) => one.destroyed())).to.eql([true, true]);
  });

  it('should use the fewest great people that reach it: a Scientist and an Artist for 3, not an Engineer too', (): void => {
    const { started, startOf, unit } = setUp(),
      scientist = unit(GreatScientist),
      engineer = unit(GreatEngineer),
      artist = unit(GreatArtist);

    started(2);
    startOf(scientist)!.perform();

    expect([scientist, engineer, artist].map((one) => one.destroyed())).to.eql([
      true,
      false,
      true,
    ]);
  });

  it('should prefer one without an Artist of as few', (): void => {
    const { started, startOf, unit } = setUp(),
      scientist = unit(GreatScientist),
      artist = unit(GreatArtist),
      engineer = unit(GreatEngineer);

    // Two needed: the Engineer or the Artist would do, and the Artist is kept.
    started(1);
    startOf(scientist)!.perform();

    expect([scientist, artist, engineer].map((one) => one.destroyed())).to.eql([
      true,
      false,
      true,
    ]);
  });

  it('should count none beside it without moves left', (): void => {
    const { started, startOf, unit } = setUp(),
      scientist = unit(GreatScientist),
      tired = unit(GreatEngineer);

    started(1);
    tired.moves().set(0);
    expect(startOf(scientist)).to.undefined;

    const rested = unit(GreatMerchant);

    startOf(scientist)!.perform();
    expect([scientist, tired, rested].map((one) => one.destroyed())).to.eql([
      true,
      false,
      true,
    ]);
  });

  it('should lengthen a golden age on, by its 8 turns', (): void => {
    const { game, player, startOf, unit } = setUp();

    startOf(unit(GreatEngineer))!.perform();

    const engineer = unit(GreatEngineer);

    unit(GreatEngineer);
    startOf(engineer)!.perform();

    const [record] = game.pendingEffects.entries(),
      { firstTurn, endTurn } = record.data();

    expect(Number(endTurn) - Number(firstTurn)).to.equal(16);
    expect(
      game.extension(goldenAgesStarted).count(player, GREAT_PEOPLE)
    ).to.equal(2);
  });

  it('should be the same order for another unit', (): void => {
    const { other, startOf, unit } = setUp(),
      engineer = unit(GreatEngineer),
      another = unit(GreatEngineer, other);

    startOf(engineer)!.forUnit(another).perform();

    expect(another.destroyed()).to.true;
    expect(engineer.destroyed()).to.false;
  });
});
