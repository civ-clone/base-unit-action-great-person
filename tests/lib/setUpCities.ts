import Buildable from '@civ-clone/core-city-build/Buildable';
import Build, { IBuildCriterion } from '@civ-clone/core-city-build/Rules/Build';
import City from '@civ-clone/core-city/City';
import CityBuild from '@civ-clone/core-city-build/CityBuild';
import CityGrowth from '@civ-clone/core-city-growth/CityGrowth';
import Civilization from '@civ-clone/core-civilization/Civilization';
import Criterion from '@civ-clone/core-rule/Criterion';
import Effect from '@civ-clone/core-rule/Effect';
import Game from '@civ-clone/core-game/Game';
import Generator from '@civ-clone/core-world-generator/Generator';
import Gold from '@civ-clone/base-city-yield-gold/Gold';
import { Land } from '@civ-clone/core-terrain/Types';
import Player from '@civ-clone/core-player/Player';
import PlayerTreasury from '@civ-clone/core-treasury/PlayerTreasury';
import Terrain from '@civ-clone/core-terrain/Terrain';
import Tile from '@civ-clone/core-world/Tile';
import Unit from '@civ-clone/core-unit/Unit';
import UnitDestroyed from '@civ-clone/core-unit/Rules/Destroyed';
import World from '@civ-clone/core-world/World';
import { buildCost } from '@civ-clone/core-city-build/Rules/BuildCost';

export class Plains extends Land {}
export class Testers extends Civilization {}

/** Something to build, as a set's Wonder: 300 shields. */
export class Monument extends Buildable {}

/** Something else to build: 40 shields. */
export class Barracks extends Buildable {}

class PlainsGenerator extends Generator {
  async generate(): Promise<Terrain[]> {
    return new Array(this.height() * this.width())
      .fill(0)
      .map((): Terrain => new Plains());
  }
}

/**
 * Three rows of plains, with a player and a rival, each with a city and a treasury of gold: the player's at (0, 0), the
 *  rival's at (2, 0). Each city can build a `Monument` (300 shields) or `Barracks` (40).
 */
export const setUpCities = async (
  setRules: (game: Game) => void = (): void => {}
) => {
  const game = new Game(),
    // Ahead of the cities, so a rule for the tiles they can work is asked as each is founded.
    ruled = setRules(game),
    world = await new World(
      new PlainsGenerator(3, 6),
      game.rules,
      game.landMasses
    ).build(),
    player = new Player(game.rules),
    rival = new Player(game.rules),
    city = (owner: Player, tile: Tile, name: string): City => {
      const created = new City(owner, tile, name, game.rules);

      game.cities.register(created);
      game.cityBuilds.register(
        new CityBuild(created, game.availableCityBuildItems, game.rules)
      );
      game.cityGrowth.register(new CityGrowth(created, game.rules));

      return created;
    },
    home = city(player, world.get(0, 0), 'Home'),
    abroad = city(rival, world.get(2, 0), 'Abroad'),
    unit = (Kind: typeof Unit, on: Tile = home.tile()): Unit => {
      const created = new Kind(null, player, on, game.rules);

      created.moves().set(1);
      game.units.register(created);

      return created;
    };

  [player, rival].forEach((each: Player): void => {
    each.setCivilization(new Testers());
    game.playerTreasuries.register(
      new PlayerTreasury(each, Gold, game.cityBuilds, game.rules)
    );
  });
  game.availableCityBuildItems.register(Monument, Barracks);
  game.rules.register(
    new Build(new Effect((): IBuildCriterion => new Criterion(() => true))),
    ...buildCost(Monument, 300),
    ...buildCost(Barracks, 40),
    // The set's own: a unit destroyed is marked so.
    new UnitDestroyed(new Effect((unit: Unit): void => unit.setDestroyed()))
  );

  void ruled;

  return { abroad, city, game, home, player, rival, unit, world };
};

export default setUpCities;
