import {
  GreatArtist,
  GreatEngineer,
  GreatGeneral,
  GreatMerchant,
  GreatScientist,
} from '@civ-clone/core-great-person/Kinds';
import {
  joinFrom,
  joinRules,
  joinedAsSpecialists,
  joinedGeneralRules,
  joinedYieldRules,
  joinedYields,
} from '../join';
import City from '@civ-clone/core-city/City';
import CityYield from '@civ-clone/core-city/Rules/Yield';
import Effect from '@civ-clone/core-rule/Effect';
import GrantPromotion from '@civ-clone/core-unit-promotion/Rules/GrantPromotion';
import GreatPersonJoined from '../Rules/GreatPersonJoined';
import GreatPersonJoinedYield from '../Rules/GreatPersonJoinedYield';
import JoinAsGreatPerson from '../JoinAsGreatPerson';
import LandUnit from '@civ-clone/base-unit-type-land/Land';
import Production from '@civ-clone/base-terrain-yield-production/Production';
import Unit from '@civ-clone/core-unit/Unit';
import UnitCreated from '@civ-clone/core-unit/Rules/Created';
import UnitYield from '@civ-clone/core-unit/Rules/Yield';
import { Attack } from '@civ-clone/core-unit/Yields';
import { grantPromotion } from '@civ-clone/core-unit-promotion/promotions';
import Veteran from '@civ-clone/base-unit-improvement-veteran/UnitImprovements/Veteran';
import Yield from '@civ-clone/core-yield/Yield';
import YieldModifier from '@civ-clone/core-city/Rules/YieldModifier';
import { expect } from 'chai';
import { greatPersonKinds } from '@civ-clone/core-great-person/GreatPersonKinds';
import { joinedTo } from '@civ-clone/core-great-person/greatPeople';
import { kinds } from '@civ-clone/core-great-person/greatPeople';
import { promotionsOf } from '@civ-clone/core-unit-promotion/promotions';
import { setUpCities } from './lib/setUpCities';

class Research extends Yield {}
class Luxuries extends Yield {}
class Gold extends Yield {}
class Warrior extends LandUnit {}
class Settler extends LandUnit {}

const total = (yields: Yield[], Type: typeof Yield): number =>
    yields
      .filter((each: Yield): boolean => each instanceof Type)
      .reduce((sum: number, each: Yield): number => sum + each.value(), 0),
  setUp = async () => {
    const cities = await setUpCities(),
      { game } = cities,
      joined: [Unit, City][] = [],
      joinOf = (unit: Unit): JoinAsGreatPerson | undefined =>
        unit
          .actions(unit.tile())
          .find(
            (action): action is JoinAsGreatPerson =>
              action instanceof JoinAsGreatPerson
          );

    game.extension(greatPersonKinds).register(...kinds);
    game.rules.register(
      ...joinRules(game, { prefix: 'test' }),
      ...joinedYieldRules(game, { prefix: 'test' }),
      ...joinedAsSpecialists(
        [
          [GreatScientist, Research, 2],
          [GreatEngineer, Production, 2],
          [GreatMerchant, Gold, 3],
          [GreatArtist, Luxuries, 2],
        ],
        { prefix: 'test' }
      ),
      new GreatPersonJoined(
        new Effect((unit: Unit, city: City): void => {
          joined.push([unit, city]);
        })
      )
    );

    return { ...cities, joined, joinOf };
  };

describe('JoinAsGreatPerson', (): void => {
  it("should be offered to any great person in its player's city, with moves left", async (): Promise<void> => {
    const { abroad, joinOf, unit, world } = await setUp();

    [
      GreatScientist,
      GreatEngineer,
      GreatMerchant,
      GreatArtist,
      GreatGeneral,
    ].forEach((Kind) =>
      expect(joinOf(unit(Kind))).to.be.instanceOf(JoinAsGreatPerson)
    );

    expect(joinOf(unit(GreatScientist, world.get(1, 0)))).to.equal(undefined);
    expect(joinOf(unit(GreatScientist, abroad.tile()))).to.equal(undefined);
    expect(joinOf(unit(Warrior))).to.equal(undefined);

    const tired = unit(GreatArtist);

    tired.moves().set(0);

    expect(joinOf(tired)).to.equal(undefined);
  });

  it('should be offered only to the kinds the glue says', async (): Promise<void> => {
    const { game, unit } = await setUpCities();

    game.rules.register(
      ...joinRules(game, { prefix: 'test', kinds: [GreatScientist] })
    );

    expect(
      unit(GreatGeneral)
        .actions()
        .some((action) => action instanceof JoinAsGreatPerson)
    ).to.equal(false);
  });

  it('should count the great person in the city for good, and use it up', async (): Promise<void> => {
    const { game, home, joinOf, joined, unit } = await setUp(),
      scientist = unit(GreatScientist);

    joinOf(scientist)!.perform();
    joinOf(unit(GreatScientist))!.perform();

    expect(scientist.destroyed()).to.equal(true);
    expect(joinedTo(home, game)).to.eql({ GreatScientist: 2 });
    expect(joined).to.have.length(2);
    expect(joined[0]).to.eql([scientist, home]);
  });

  it('should do nothing for a great person no longer in the city it was offered', async (): Promise<void> => {
    const { game, home, joinOf, joined, unit, world } = await setUp(),
      artist = unit(GreatArtist),
      action = joinOf(artist)!;

    artist.setTile(world.get(1, 0));
    action.perform();

    expect(artist.destroyed()).to.equal(false);
    expect(joinedTo(home, game)).to.eql({});
    expect(joined).to.eql([]);
    expect(
      joinFrom(
        new Warrior(null, artist.player(), home.tile(), game.rules),
        home,
        game
      )
    ).to.equal(false);
  });

  it("should add as much as three of each kind's specialists make, as a plain yield the city's modifiers multiply", async (): Promise<void> => {
    const { game, home, joinOf, unit } = await setUp();

    game.rules.register(
      // A Library: half as much research again, of what the city's yield rules made.
      new YieldModifier(
        new Effect(
          (city: City, yields: Yield[], base: Yield[]): Yield =>
            new Research(total(base, Research) / 2, 'Library')
        )
      )
    );

    expect(total(home.yields(), Research)).to.equal(0);

    joinOf(unit(GreatScientist))!.perform();
    joinOf(unit(GreatScientist))!.perform();
    joinOf(unit(GreatMerchant))!.perform();
    joinOf(unit(GreatEngineer))!.perform();
    joinOf(unit(GreatArtist))!.perform();

    const yields = home.yields();

    expect(total(yields, Research)).to.equal(18);
    expect(total(yields, Gold)).to.equal(9);
    expect(total(yields, Production)).to.equal(6);
    expect(total(yields, Luxuries)).to.equal(6);
    expect(joinedYields(home, game).map((each) => each.value())).to.eql([
      6, 6, 9, 12,
    ]);
  });

  it('should add nothing for a General, nor for a kind no rule gives a yield', async (): Promise<void> => {
    const { game, home, joinOf, unit } = await setUp();

    joinOf(unit(GreatGeneral))!.perform();

    expect(joinedTo(home, game)).to.eql({ GreatGeneral: 1 });
    expect(joinedYields(home, game)).to.eql([]);
    expect(
      game.rules
        .get(CityYield)
        .filter((rule) => rule.validate(home, []))
        .map((rule) => rule.id())
    ).to.include('test:city/yield/joined-great-people');
  });

  it('should take every GreatPersonJoinedYield answer', async (): Promise<void> => {
    const { game, home, joinOf, unit } = await setUp();

    game.rules.register(
      new GreatPersonJoinedYield(
        new Effect((city: City, Kind, count: number): Yield[] => [
          new Production(count),
          new Gold(1),
        ])
      )
    );
    joinOf(unit(GreatScientist))!.perform();

    const yields = home.yields();

    expect(total(yields, Research)).to.equal(6);
    expect(total(yields, Production)).to.equal(1);
    expect(total(yields, Gold)).to.equal(1);
  });
});

describe('a General who has joined a city', (): void => {
  const generalGame = async () => {
    const set = await setUp();

    set.game.rules.register(
      new UnitCreated(
        new Effect((unit: Unit): void => set.game.units.register(unit))
      ),
      // A Warrior can attack, a Settler can't.
      new UnitYield(
        new Effect((unit: Unit, unitYield: Yield): void => {
          if (unitYield instanceof Attack && unit instanceof Warrior) {
            unitYield.set(1);
          }
        })
      ),
      ...joinedGeneralRules(set.game, { prefix: 'test', Veteran })
    );

    return set;
  };

  it("should make no veterans of units that can't attack, nor make one a Barracks made a veteran one twice", async (): Promise<void> => {
    const { game, home, joinOf, player, unit } = await generalGame();

    // As a set's Barracks do, before the General's rule.
    game.rules.register(
      new UnitCreated(
        new Effect((unit: Unit): void => {
          grantPromotion(unit, Veteran, 'building', {
            ruleRegistry: game.rules,
            unitImprovementRegistry: game.unitImprovements,
          });
        })
      )
    );
    joinOf(unit(GreatGeneral))!.perform();

    const warrior = new Warrior(home, player, home.tile(), game.rules),
      settler = new Settler(home, player, home.tile(), game.rules);

    expect(
      promotionsOf(warrior, {
        unitImprovementRegistry: game.unitImprovements,
      }).map((promotion) => promotion.constructor.name)
    ).to.eql(['Veteran']);
    // The Barracks' only: the General's rule asks for a unit that can attack.
    expect(
      promotionsOf(settler, {
        unitImprovementRegistry: game.unitImprovements,
      }).map((promotion) => promotion.constructor.name)
    ).to.eql(['Veteran']);
  });

  it("should make no veteran of a unit that can't attack", async (): Promise<void> => {
    const { game, home, joinOf, player, unit } = await generalGame();

    joinOf(unit(GreatGeneral))!.perform();

    expect(
      promotionsOf(new Settler(home, player, home.tile(), game.rules), {
        unitImprovementRegistry: game.unitImprovements,
      })
    ).to.eql([]);
  });

  it('should make the units built there veterans, granted as a building does', async (): Promise<void> => {
    const { abroad, game, home, joinOf, player, rival, unit } =
        await generalGame(),
      granted: [Unit, unknown, unknown][] = [];

    game.rules.register(
      new GrantPromotion(
        new Effect((unit: Unit, Promotion, cause, source): undefined => {
          granted.push([unit, cause, source]);

          return undefined;
        })
      )
    );

    const before = new Warrior(home, player, home.tile(), game.rules);

    joinOf(unit(GreatGeneral))!.perform();

    const after = new Warrior(home, player, home.tile(), game.rules),
      elsewhere = new Warrior(abroad, rival, abroad.tile(), game.rules),
      noCity = new Warrior(null, player, home.tile(), game.rules);

    expect(
      promotionsOf(before, { unitImprovementRegistry: game.unitImprovements })
    ).to.eql([]);
    expect(
      promotionsOf(after, {
        unitImprovementRegistry: game.unitImprovements,
      }).map((promotion) => promotion.constructor)
    ).to.eql([Veteran]);
    expect(
      promotionsOf(elsewhere, {
        unitImprovementRegistry: game.unitImprovements,
      })
    ).to.eql([]);
    expect(
      promotionsOf(noCity, { unitImprovementRegistry: game.unitImprovements })
    ).to.eql([]);
    expect(granted).to.eql([[after, 'building', GreatGeneral]]);
  });

  it('should give what an add-on answers in its place', async (): Promise<void> => {
    const { game, home, joinOf, player, unit } = await generalGame();

    game.rules.register(new GrantPromotion(new Effect((): null => null)));
    joinOf(unit(GreatGeneral))!.perform();

    const built = new Warrior(home, player, home.tile(), game.rules);

    expect(
      promotionsOf(built, { unitImprovementRegistry: game.unitImprovements })
    ).to.eql([]);
  });

  it('should make no veterans of great people born there, nor where another kind joined', async (): Promise<void> => {
    const { game, home, joinOf, player, unit } = await generalGame();

    joinOf(unit(GreatScientist))!.perform();

    const built = new Warrior(home, player, home.tile(), game.rules);

    joinOf(unit(GreatGeneral))!.perform();

    const born = new GreatArtist(home, player, home.tile(), game.rules);

    expect(
      promotionsOf(built, { unitImprovementRegistry: game.unitImprovements })
    ).to.eql([]);
    expect(
      promotionsOf(born, { unitImprovementRegistry: game.unitImprovements })
    ).to.eql([]);
  });

  it('should keep the General with a city that is taken, for its new player', async (): Promise<void> => {
    const { game, home, joinOf, rival, unit } = await generalGame();

    joinOf(unit(GreatGeneral))!.perform();
    home.capture(rival);

    const built = new Warrior(home, rival, home.tile(), game.rules);

    expect(
      promotionsOf(built, {
        unitImprovementRegistry: game.unitImprovements,
      }).map((promotion) => promotion.constructor)
    ).to.eql([Veteran]);
  });
});
