import {
  Academy,
  Citadel,
  CustomsHouse,
  Landmark,
  Manufactory,
} from '@civ-clone/base-great-improvement/Improvements';
import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import {
  builtRules,
  pillagedRules,
} from '@civ-clone/base-tile-improvement/lib/lifecycle';
import { greatImprovementFor, improveFrom, improveRules } from '../improve';
import BuildGreatImprovement from '../BuildGreatImprovement';
import City from '@civ-clone/core-city/City';
import CityTiles from '@civ-clone/core-city/Rules/Tiles';
import Effect from '@civ-clone/core-rule/Effect';
import GreatImprovementBuilt from '../Rules/GreatImprovementBuilt';
import Irrigation from '@civ-clone/base-tile-improvement-irrigation/Irrigation';
import LandUnit from '@civ-clone/base-unit-type-land/Land';
import TileImprovement from '@civ-clone/core-tile-improvement/TileImprovement';
import Tileset from '@civ-clone/core-world/Tileset';
import Unit from '@civ-clone/core-unit/Unit';
import WorkedTile from '@civ-clone/core-city/WorkedTile';
import { expect } from 'chai';
import {
  citadelRules,
  ownerOf,
} from '@civ-clone/base-great-improvement/greatImprovements';
import CitadelEffect from '@civ-clone/base-great-improvement/Rules/CitadelEffect';
import Player from '@civ-clone/core-player/Player';
import TurnStart from '@civ-clone/core-player/Rules/TurnStart';
import { registerGreatImprovements } from '@civ-clone/base-great-improvement/greatImprovements';
import { setUpCities } from './lib/setUpCities';
import Contact from '@civ-clone/base-diplomacy-interaction-contact/Contact';
import RuleRegistry from '@civ-clone/core-rule/RuleRegistry';
import Tile from '@civ-clone/core-world/Tile';

class Warrior extends LandUnit {}

const setUp = async () => {
  const cities = await setUpCities((game) =>
      game.rules.register(
        ...builtRules([], game.tileImprovements, game.engine),
        ...pillagedRules(game.tileImprovements, game.engine),
        // Each city can work the tiles beside it.
        new CityTiles(
          new Effect(
            (city: City): Tileset =>
              Tileset.from(...city.tile().getSurroundingArea(1).entries())
          )
        )
      )
    ),
    { game } = cities,
    built: [Unit, TileImprovement][] = [],
    improveOf = (unit: Unit): BuildGreatImprovement | undefined =>
      unit
        .actions(unit.tile())
        .find(
          (action): action is BuildGreatImprovement =>
            action instanceof BuildGreatImprovement
        );

  registerGreatImprovements(game, { prefix: 'test' });
  game.rules.register(
    ...improveRules(game, { prefix: 'test' }),
    new GreatImprovementBuilt(
      new Effect((unit: Unit, improvement: TileImprovement): void => {
        built.push([unit, improvement]);
      })
    )
  );

  return { ...cities, built, improveOf };
};

describe('BuildGreatImprovement', (): void => {
  it("should build each kind's own, at once, owned by its player, and use the great person up", async (): Promise<void> => {
    const { built, game, improveOf, player, unit, world } = await setUp(),
      tile = world.get(1, 0);

    (
      [
        [GreatScientist, Academy],
        [GreatEngineer, Manufactory],
        [GreatMerchant, CustomsHouse],
        [GreatArtist, Landmark],
        [GreatGeneral, Citadel],
      ] as [typeof Unit, typeof TileImprovement][]
    ).forEach(([Kind, Improvement]) => {
      const greatPerson = unit(Kind, tile),
        action = improveOf(greatPerson)!;

      expect(action.improvement()).to.equal(Improvement);
      expect(greatImprovementFor(greatPerson)).to.equal(Improvement);
    });

    const [first] = game.units
        .getByTile(tile)
        .filter((each) => each instanceof GreatScientist),
      irrigation = new Irrigation(tile, game.rules);

    improveOf(first)!.perform();

    const [academy] = game.tileImprovements.getByTile(tile);

    expect(academy).to.be.instanceOf(Academy);
    expect(game.tileImprovements.includes(irrigation)).to.equal(false);
    expect(ownerOf(academy, game)).to.equal(player);
    expect(first.destroyed()).to.equal(true);
    expect(built).to.eql([[first, academy]]);
    // One a tile.
    expect(
      game.units
        .getByTile(tile)
        .filter((each) => !each.destroyed())
        .map(improveOf)
    ).to.eql([undefined, undefined, undefined, undefined]);
  });

  it("should be offered only on a tile in its player's territory, not a city's, with moves left", async (): Promise<void> => {
    const { abroad, game, home, improveOf, unit, world } = await setUp(),
      engineer = unit(GreatEngineer, world.get(1, 0));

    expect(improveOf(unit(GreatEngineer, home.tile()))).to.equal(undefined);
    // Beyond its cities' tiles.
    expect(improveOf(unit(GreatEngineer, world.get(4, 0)))).to.equal(undefined);
    expect(improveOf(unit(Warrior, world.get(1, 0)))).to.equal(undefined);

    // The tile both can work, once the rival's city works it.
    game.workedTiles.register(new WorkedTile(world.get(1, 0), abroad));

    expect(improveOf(engineer)).to.equal(undefined);

    game.workedTiles.unregisterByTile(world.get(1, 0));

    expect(improveOf(engineer)).to.be.instanceOf(BuildGreatImprovement);

    engineer.moves().set(0);

    expect(improveOf(engineer)).to.equal(undefined);
  });

  it('should do nothing where the tile is no longer one it may build on', async (): Promise<void> => {
    const { abroad, built, game, improveOf, unit, world } = await setUp(),
      merchant = unit(GreatMerchant, world.get(1, 0)),
      action = improveOf(merchant)!;

    game.workedTiles.register(new WorkedTile(world.get(1, 0), abroad));
    action.perform();

    expect(merchant.destroyed()).to.equal(false);
    expect(game.tileImprovements.getByTile(world.get(1, 0))).to.eql([]);
    expect(built).to.eql([]);
    expect(improveFrom(merchant, Landmark, game)).to.equal(null);
  });

  it("should not use the great person up when the set's rules don't put the improvement on the tile", async (): Promise<void> => {
    // One built with rules that put nothing on a tile.
    class Unbuilt extends Academy {
      constructor(tile: Tile) {
        super(tile, new RuleRegistry());
      }
    }

    const { built, game, unit, world } = await setUp(),
      scientist = unit(GreatScientist, world.get(1, 0));

    expect(improveFrom(scientist, Unbuilt, game)).to.equal(null);
    expect(scientist.destroyed()).to.equal(false);
    expect(game.tileImprovements.getByTile(world.get(1, 0))).to.eql([]);
    expect(built).to.eql([]);
  });

  it('should build what the glue says each kind builds', async (): Promise<void> => {
    const { game, unit, world } = await setUpCities((game) =>
      game.rules.register(
        new CityTiles(
          new Effect(
            (city: City): Tileset =>
              Tileset.from(...city.tile().getSurroundingArea(1).entries())
          )
        )
      )
    );

    game.rules.register(
      ...improveRules(game, {
        prefix: 'test',
        improvements: [[GreatGeneral, Landmark]],
      })
    );

    const [action] = unit(GreatGeneral, world.get(1, 0))
      .actions()
      .filter(
        (each): each is BuildGreatImprovement =>
          each instanceof BuildGreatImprovement
      );

    expect(action.improvement()).to.equal(Landmark);
    expect(
      unit(GreatScientist, world.get(1, 0))
        .actions()
        .some((each) => each instanceof BuildGreatImprovement)
    ).to.equal(false);
  });

  it("should have a Great General, created directly, build a Citadel whose effect then runs at its owner's turn start on an enemy unit beside it", async (): Promise<void> => {
    const { abroad, game, improveOf, player, rival, unit, world } =
        await setUp(),
      general = unit(GreatGeneral, world.get(1, 0)),
      affected: [Unit, TileImprovement, Player][] = [];

    game.interactions.register(
      new Contact(player, rival, game.rules, game.turn)
    );
    game.rules.register(
      ...citadelRules(game, { prefix: 'test' }),
      new CitadelEffect(
        new Effect(
          (each: Unit, citadel: TileImprovement, owner: Player): void => {
            affected.push([each, citadel, owner]);
          }
        )
      )
    );

    general.action(improveOf(general)!);

    const [citadel] = game.tileImprovements.getByTile(world.get(1, 0));

    expect(citadel).to.be.instanceOf(Citadel);
    expect(general.destroyed()).to.equal(true);

    // The rival's city gone, a unit of theirs stands beside the Citadel, outside a city.
    game.cities.unregister(abroad);

    const enemy = new Warrior(null, rival, world.get(2, 0), game.rules);

    game.units.register(enemy);
    game.rules.process(TurnStart, rival);

    expect(affected).to.eql([]);

    game.rules.process(TurnStart, player);

    expect(affected).to.eql([[enemy, citadel, player]]);
  });
});
