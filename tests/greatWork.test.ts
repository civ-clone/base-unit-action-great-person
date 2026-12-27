import {
  GreatArtist,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import {
  createGreatWorkFrom,
  greatWorkYieldOf,
  greatWorkYields,
  greatWorksIn,
  registerGreatWorks,
} from '../greatWork';
import City from '@civ-clone/core-city/City';
import CityGreatWorks from '../CityGreatWorks';
import CreateGreatWork from '../CreateGreatWork';
import Effect from '@civ-clone/core-rule/Effect';
import GreatWorkCreated from '../Rules/GreatWorkCreated';
import GreatWorkYield from '../Rules/GreatWorkYield';
import LandUnit from '@civ-clone/base-unit-type-land/Land';
import Unit from '@civ-clone/core-unit/Unit';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { expect } from 'chai';
import { joinedTo } from '@civ-clone/core-great-person/greatPeople';
import { setUpCities } from './lib/setUpCities';

class Culture extends Yield {}
class Luxuries extends Yield {}
class Warrior extends LandUnit {}

const total = (yields: Yield[], Type: typeof Yield): number =>
    yields
      .filter((each: Yield): boolean => each instanceof Type)
      .reduce((sum: number, each: Yield): number => sum + each.value(), 0),
  setUp = async () => {
    const cities = await setUpCities(),
      { game } = cities,
      created: [Unit, City][] = [],
      workOf = (unit: Unit): CreateGreatWork | undefined =>
        unit
          .actions(unit.tile())
          .find(
            (action): action is CreateGreatWork =>
              action instanceof CreateGreatWork
          );

    registerGreatWorks(game, { prefix: 'test' });
    game.rules.register(
      greatWorkYieldOf(Culture, 6, { prefix: 'test' }),
      new GreatWorkCreated(
        new Effect((unit: Unit, city: City): void => {
          created.push([unit, city]);
        })
      )
    );

    return { ...cities, created, workOf };
  };

describe('CreateGreatWork', (): void => {
  it("should be offered to a Great Artist in its player's city, with moves left, and to no other kind", async (): Promise<void> => {
    const { abroad, unit, workOf, world } = await setUp();

    expect(workOf(unit(GreatArtist))).to.be.instanceOf(CreateGreatWork);
    expect(workOf(unit(GreatScientist))).to.equal(undefined);
    expect(workOf(unit(Warrior))).to.equal(undefined);
    expect(workOf(unit(GreatArtist, world.get(1, 0)))).to.equal(undefined);
    expect(workOf(unit(GreatArtist, abroad.tile()))).to.equal(undefined);

    const tired = unit(GreatArtist);

    tired.moves().set(0);

    expect(workOf(tired)).to.equal(undefined);
  });

  it('should be offered to the kinds the glue says', async (): Promise<void> => {
    const { game, unit } = await setUpCities();

    registerGreatWorks(game, { prefix: 'test', kinds: [GreatMerchant] });

    const offered = (kind: typeof Unit): boolean =>
      unit(kind)
        .actions()
        .some((action) => action instanceof CreateGreatWork);

    expect(offered(GreatMerchant)).to.equal(true);
    expect(offered(GreatArtist)).to.equal(false);
  });

  it('should count the great work in the city for good, use the great person up, and not join it', async (): Promise<void> => {
    const { created, game, home, unit, workOf } = await setUp(),
      artist = unit(GreatArtist);

    workOf(artist)!.perform();
    workOf(unit(GreatArtist))!.perform();

    expect(artist.destroyed()).to.equal(true);
    expect(greatWorksIn(home, game)).to.equal(2);
    expect(joinedTo(home, game)).to.eql({});
    expect(created).to.have.length(2);
    expect(created[0]).to.eql([artist, home]);
  });

  it('should do nothing for a great person gone, or no longer in the city it was offered', async (): Promise<void> => {
    const { abroad, game, home, unit, workOf } = await setUp(),
      artist = unit(GreatArtist),
      work = workOf(artist)!;

    artist.setTile(abroad.tile());
    work.perform();

    expect(artist.destroyed()).to.equal(false);
    expect(greatWorksIn(home, game)).to.equal(0);

    const gone = unit(GreatArtist);

    gone.destroy();

    expect(createGreatWorkFrom(gone, home, game)).to.equal(false);
    expect(greatWorksIn(home, game)).to.equal(0);
  });

  it("should add what the rules say for each, as a plain yield the city's modifiers multiply", async (): Promise<void> => {
    const { game, home, unit, workOf } = await setUp();

    game.rules.register(
      // Half as much culture again, of what the city's yield rules made.
      new YieldModifier(
        new Effect(
          (city: City, yields: Yield[], base: Yield[]): Yield =>
            new Culture(total(base, Culture) / 2, 'Gallery')
        )
      ),
      new GreatWorkYield(
        new Effect((city: City, count: number): Yield => new Luxuries(count))
      )
    );

    expect(total(home.yields(), Culture)).to.equal(0);
    expect(greatWorkYields(home, game)).to.eql([]);

    workOf(unit(GreatArtist))!.perform();
    workOf(unit(GreatArtist))!.perform();

    const yields = home.yields();

    expect(total(yields, Culture)).to.equal(18);
    expect(total(yields, Luxuries)).to.equal(2);
  });

  it('should stay with a city that is taken, and go with one destroyed', async (): Promise<void> => {
    const { game, home, rival, unit, workOf } = await setUp();

    workOf(unit(GreatArtist))!.perform();
    home.capture(rival);

    expect(greatWorksIn(home, game)).to.equal(1);
    expect(total(home.yields(), Culture)).to.equal(6);

    home.destroy();

    expect(greatWorksIn(home, game)).to.equal(0);
  });

  it('should register its record, so it is saved', async (): Promise<void> => {
    const { game } = await setUp();

    expect(game.classes.get('CityGreatWorks')).to.equal(CityGreatWorks);
  });
});
