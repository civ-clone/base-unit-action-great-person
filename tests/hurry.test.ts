import { Barracks, Monument, setUpCities } from './lib/setUpCities';
import {
  GreatEngineer,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import {
  fullHurry,
  hurryAmount,
  hurryBySize,
  hurryRules,
  hurryWhatIsLeft,
  leftToBuild,
} from '../hurry';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import GreatPersonHurried from '../Rules/GreatPersonHurried';
import GreatPersonHurry from '../Rules/GreatPersonHurry';
import HurryBuild from '../HurryBuild';
import Unit from '@civ-clone/core-unit/Unit';
import { expect } from 'chai';

const setUp = async () => {
  const cities = await setUpCities(),
    { game } = cities,
    hurried: [Unit, City, number][] = [],
    hurryOf = (unit: Unit): HurryBuild | undefined =>
      unit
        .actions(unit.tile())
        .find((action): action is HurryBuild => action instanceof HurryBuild),
    progressOf = (city: City): number =>
      game.cityBuilds.getByCity(city).progress().value();

  game.rules.register(
    ...hurryRules(game, { prefix: 'test' }),
    new GreatPersonHurried(
      new Effect((unit: Unit, city: City, shields: number): void => {
        hurried.push([unit, city, shields]);
      })
    )
  );

  return { ...cities, hurried, hurryOf, progressOf };
};

describe('HurryBuild', (): void => {
  it("should be offered to a Great Engineer in its player's city, while the city has something left to build", async (): Promise<void> => {
    const { abroad, game, home, hurryOf, unit, world } = await setUp(),
      engineer = unit(GreatEngineer);

    // Nothing being built.
    expect(hurryOf(engineer)).to.equal(undefined);

    game.cityBuilds.getByCity(home).build(Monument);

    expect(hurryOf(engineer)).to.be.instanceOf(HurryBuild);
    expect(hurryOf(engineer)!.city()).to.equal(home);
    expect(hurryOf(unit(GreatScientist))).to.equal(undefined);
    expect(hurryOf(unit(GreatMerchant))).to.equal(undefined);

    // Outside a city, and in a rival's.
    game.cityBuilds.getByCity(abroad).build(Monument);
    expect(hurryOf(unit(GreatEngineer, world.get(1, 0)))).to.equal(undefined);
    expect(hurryOf(unit(GreatEngineer, abroad.tile()))).to.equal(undefined);

    // Nothing left to build.
    game.cityBuilds.getByCity(home).progress().set(300);
    expect(leftToBuild(home, game)).to.equal(0);
    expect(hurryOf(engineer)).to.equal(undefined);
  });

  it('should be offered only with moves left', async (): Promise<void> => {
    const { game, home, hurryOf, unit } = await setUp(),
      engineer = unit(GreatEngineer);

    game.cityBuilds.getByCity(home).build(Monument);
    engineer.moves().set(0);

    expect(hurryOf(engineer)).to.equal(undefined);
  });

  it('should finish the build without a rule, and use the great person up', async (): Promise<void> => {
    const { game, home, hurried, hurryOf, progressOf, unit } = await setUp(),
      engineer = unit(GreatEngineer);

    game.cityBuilds.getByCity(home).build(Monument);
    game.cityBuilds.getByCity(home).progress().set(120);

    engineer.action(hurryOf(engineer)!);

    expect(progressOf(home)).to.equal(300);
    expect(engineer.destroyed()).to.equal(true);
    expect(hurried).to.eql([[engineer, home, 180]]);
  });

  it('should add what the rule says, never more than what is left, so several can hurry one build', async (): Promise<void> => {
    const { game, home, hurried, hurryOf, progressOf, unit } = await setUp(),
      [first, second, third] = [
        unit(GreatEngineer),
        unit(GreatEngineer),
        unit(GreatEngineer),
      ];

    game.rules.register(
      ...hurryBySize(game, { prefix: 'test', base: 150, perSize: 15 })
    );
    game.cityBuilds.getByCity(home).build(Monument);
    game.cityGrowth.getByCity(home).grow();
    game.cityGrowth.getByCity(home).grow();

    expect(game.cityGrowth.getByCity(home).size()).to.equal(3);

    expect(fullHurry(first, home, game)).to.equal(195);

    first.action(hurryOf(first)!);

    expect(progressOf(home)).to.equal(195);
    // 105 left: the full amount is still 195, what it adds no more than what's left.
    expect(fullHurry(second, home, game)).to.equal(195);
    expect(hurryAmount(second, home, game)).to.equal(105);

    second.action(hurryOf(second)!);

    expect(progressOf(home)).to.equal(300);
    expect(hurried.map(([, , shields]) => shields)).to.eql([195, 105]);
    // Nothing left: the third waits.
    expect(hurryOf(third)).to.equal(undefined);
    expect(third.destroyed()).to.equal(false);
  });

  it('should take the first answer that is a number, and none below nothing', async (): Promise<void> => {
    const { game, home, hurryOf, unit } = await setUp(),
      engineer = unit(GreatEngineer);

    game.cityBuilds.getByCity(home).build(Barracks);
    game.rules.register(
      new GreatPersonHurry(new Effect((): number => -5)),
      ...hurryWhatIsLeft(game, { prefix: 'test' })
    );

    // A rule's answer of less than nothing leaves nothing to add, so it isn't offered.
    expect(hurryOf(engineer)).to.equal(undefined);
  });

  it("should leave what happens when the build changes afterwards to the set's own rules", async (): Promise<void> => {
    const { game, home, hurryOf, progressOf, unit } = await setUp(),
      engineer = unit(GreatEngineer);

    game.cityBuilds.getByCity(home).build(Monument);
    engineer.action(hurryOf(engineer)!);
    game.cityBuilds.getByCity(home).build(Barracks);

    // No set's rules here, so the shields stay, as core-city-build keeps them.
    expect(progressOf(home)).to.equal(300);
    expect(
      game.rules.entries().map((rule) => rule.constructor.name)
    ).not.to.include('ProductionChanged');
  });

  it('should do nothing where the great person is no longer in the city it was offered', async (): Promise<void> => {
    const { game, home, hurried, hurryOf, progressOf, unit, world } =
        await setUp(),
      engineer = unit(GreatEngineer);

    game.cityBuilds.getByCity(home).build(Monument);

    const hurry = hurryOf(engineer)!;

    engineer.setTile(world.get(1, 0));
    engineer.action(hurry);

    expect(progressOf(home)).to.equal(0);
    expect(engineer.destroyed()).to.equal(false);
    expect(hurried).to.eql([]);
  });
});
