import {
  GreatArtist,
  GreatGeneral,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import { researchRules, researchWhatIsLeft, whatIsLeftOf } from '../research';
import Advance from '@civ-clone/core-science/Advance';
import CompleteResearch from '../CompleteResearch';
import Cost from '@civ-clone/core-science/Rules/Cost';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import GreatPersonResearch from '../Rules/GreatPersonResearch';
import Movement from '@civ-clone/core-unit/Yields/Movement';
import NonCombatant from '@civ-clone/base-unit-trait-non-combatant/NonCombatant';
import Player from '@civ-clone/core-player/Player';
import PlayerResearch from '@civ-clone/core-science/PlayerResearch';
import Research from '@civ-clone/core-science/Yields/Research';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import UnitTrait from '@civ-clone/core-unit/UnitTrait';
import IgnoresZoneOfControl from '@civ-clone/base-unit-trait-ignores-zone-of-control/IgnoresZoneOfControl';
import World from '@civ-clone/core-world/World';
import { expect } from 'chai';
import { greatPersonUnitRules } from '../unitRules';

class Writing extends Advance {}

const setUp = () => {
  const game = new Game(),
    world = new World(new Generator(2, 1)),
    tile = new Tile(0, 0, new Terrain(), world),
    other = new Tile(1, 0, new Terrain(), world),
    player = new Player(game.rules),
    playerResearch = new PlayerResearch(player, game.advances, game.rules),
    unit = (Kind: typeof Unit = GreatScientist): Unit => {
      const created = new Kind(null, player, tile, game.rules);

      created.moves().set(1);
      game.units.register(created);

      return created;
    },
    completeResearchOf = (of: Unit, to: Tile = tile) =>
      of
        .actions(to)
        .find(
          (action): action is CompleteResearch =>
            action instanceof CompleteResearch
        );

  game.advances.register(Writing);
  game.playerResearch.register(playerResearch);
  game.rules.register(
    new Cost(new Effect((): number => 40)),
    // The set's own: a unit destroyed is marked so.
    new UnitDestroyed(new Effect((unit: Unit): void => unit.setDestroyed())),
    ...researchRules(game, { prefix: 'test' })
  );

  return {
    completeResearchOf,
    game,
    other,
    player,
    playerResearch,
    tile,
    unit,
  };
};

describe('CompleteResearch', (): void => {
  it('should be offered to a Great Scientist on its own tile with moves left, researching or not', (): void => {
    const { completeResearchOf, other, playerResearch, unit } = setUp(),
      scientist = unit();

    // Offered with nothing being researched too: the page has the player choose an advance first.
    expect(completeResearchOf(scientist)).to.instanceOf(CompleteResearch);

    playerResearch.research(Writing);

    expect(completeResearchOf(scientist)).to.instanceOf(CompleteResearch);
    expect(completeResearchOf(scientist, other)).to.undefined;
    expect(completeResearchOf(unit(GreatArtist))).to.undefined;

    scientist.moves().set(0);

    expect(completeResearchOf(scientist)).to.undefined;
  });

  it('should finish the advance being researched with what is left of it, and use the great person up', (): void => {
    const { completeResearchOf, playerResearch, unit } = setUp(),
      scientist = unit();

    playerResearch.research(Writing);
    playerResearch.add(new Research(15));

    expect(whatIsLeftOf(playerResearch)).to.equal(25);

    completeResearchOf(scientist)!.perform();

    expect(playerResearch.completed(Writing)).to.true;
    expect(playerResearch.researching()).to.null;
    expect(playerResearch.progress().value()).to.equal(0);
    expect(scientist.destroyed()).to.true;
  });

  it('should add what a GreatPersonResearch rule says, the first number answered', (): void => {
    const { completeResearchOf, game, playerResearch, unit } = setUp(),
      scientist = unit();

    game.rules.register(
      new GreatPersonResearch(new Effect((): number => 10)),
      ...researchWhatIsLeft()
    );
    playerResearch.research(Writing);
    completeResearchOf(scientist)!.perform();

    expect(playerResearch.completed(Writing)).to.false;
    expect(playerResearch.progress().value()).to.equal(10);
    expect(scientist.destroyed()).to.true;
  });

  it('should do nothing once nothing is being researched, and keep the great person', (): void => {
    const { completeResearchOf, playerResearch, unit } = setUp(),
      scientist = unit();

    playerResearch.research(Writing);

    const action = completeResearchOf(scientist)!;

    playerResearch.addAdvance(Writing);
    action.perform();

    expect(scientist.destroyed()).to.false;
  });

  it('should be the same order for another unit', (): void => {
    const { completeResearchOf, playerResearch, unit } = setUp(),
      scientist = unit(),
      another = unit();

    playerResearch.research(Writing);
    completeResearchOf(scientist)!.forUnit(another).perform();

    expect(another.destroyed()).to.true;
    expect(scientist.destroyed()).to.false;
  });
});

describe('greatPersonUnitRules', (): void => {
  it('should make every kind a non-combatant that moves 1 a turn, and the General 2', (): void => {
    const game = new Game(),
      world = new World(new Generator(1, 1)),
      tile = new Tile(0, 0, new Terrain(), world),
      player = new Player(game.rules);

    game.rules.register(...greatPersonUnitRules({ prefix: 'test' }));

    const scientist = new GreatScientist(null, player, tile, game.rules),
      general = new GreatGeneral(null, player, tile, game.rules);

    expect(scientist.hasTrait(NonCombatant)).to.true;
    expect(general.hasTrait(NonCombatant)).to.true;
    expect(scientist.hasTrait(IgnoresZoneOfControl)).to.true;
    expect(general.hasTrait(IgnoresZoneOfControl)).to.true;
    expect(scientist.attack().value()).to.equal(0);
    expect(scientist.defence().value()).to.equal(1);
    expect(scientist.movement().value()).to.equal(1);
    expect(general.movement()).to.instanceOf(Movement);
    expect(general.movement().value()).to.equal(2);
  });

  it('should give every kind the traits given beside, where the game has them', (): void => {
    class Unbribable extends UnitTrait {}
    class NoHomeCity extends UnitTrait {}

    const game = new Game(),
      world = new World(new Generator(1, 1)),
      tile = new Tile(0, 0, new Terrain(), world),
      player = new Player(game.rules);

    game.rules.register(
      ...greatPersonUnitRules({
        prefix: 'test',
        traits: [Unbribable, NoHomeCity],
      })
    );

    [GreatScientist, GreatGeneral, GreatArtist].forEach((Kind): void => {
      const greatPerson = new Kind(null, player, tile, game.rules);

      expect(greatPerson.hasTrait(NonCombatant)).to.true;
      expect(greatPerson.hasTrait(Unbribable)).to.true;
      expect(greatPerson.hasTrait(NoHomeCity)).to.true;
    });
  });
});
