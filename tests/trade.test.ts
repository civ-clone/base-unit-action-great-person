import {
  GreatEngineer,
  GreatMerchant,
} from '@civ-clone/core-great-person/Kinds';
import {
  tradeCityFor,
  tradeMissionFromHistory,
  tradeMissionRules,
} from '../trade';
import Barbarian from '@civ-clone/base-civilization-barbarian/Barbarian';
import Ceasefire from '@civ-clone/base-diplomacy-declaration-ceasefire/Ceasefire';
import City from '@civ-clone/core-city/City';
import Effect from '@civ-clone/core-rule/Effect';
import GreatPersonTradeMission from '../Rules/GreatPersonTradeMission';
import GreatPersonTraded from '../Rules/GreatPersonTraded';
import Peace from '@civ-clone/base-diplomacy-declaration-peace/Peace';
import Player from '@civ-clone/core-player/Player';
import Tile from '@civ-clone/core-world/Tile';
import TradeMission from '../TradeMission';
import Unit from '@civ-clone/core-unit/Unit';
import War from '@civ-clone/base-diplomacy-declaration-war/War';
import { expect } from 'chai';
import { outputHistory } from '@civ-clone/core-great-person/OutputHistory';
import { setUpCities } from './lib/setUpCities';

const setUp = async () => {
  const cities = await setUpCities(),
    { abroad, game, player, rival, world } = cities,
    traded: [Unit, City, number][] = [],
    beside = world.get(1, 0),
    tradeOf = (
      unit: Unit,
      to: Tile = abroad.tile()
    ): TradeMission | undefined =>
      unit
        .actions(to)
        .find(
          (action): action is TradeMission => action instanceof TradeMission
        ),
    gold = (of: Player = player): number =>
      game.playerTreasuries.getByPlayer(of)[0].value(),
    peace = (): Peace => {
      const declaration = new Peace(player, rival, game.rules, game.turn);

      game.interactions.register(declaration);

      return declaration;
    };

  // The rival's city made 6, then 7, then 8 trade.
  [6, 7, 8].forEach((value: number, turn: number): void =>
    game.extension(outputHistory).forCity(abroad).record(value, turn)
  );

  game.rules.register(
    ...tradeMissionRules(game, { prefix: 'test' }),
    new GreatPersonTraded(
      new Effect((unit: Unit, city: City, amount: number): void => {
        traded.push([unit, city, amount]);
      })
    )
  );

  return { ...cities, beside, gold, peace, tradeOf, traded };
};

describe('TradeMission', (): void => {
  it("should be offered to a Great Merchant beside a rival's city at peace, and to no other kind", async (): Promise<void> => {
    const { abroad, beside, game, peace, tradeOf, unit } = await setUp(),
      merchant = unit(GreatMerchant, beside);

    // Met, with no treaty.
    expect(tradeOf(merchant)).to.equal(undefined);

    peace();

    expect(tradeOf(merchant)).to.be.instanceOf(TradeMission);
    expect(tradeOf(merchant)!.city()).to.equal(abroad);
    expect(tradeCityFor(merchant, abroad.tile(), game)).to.equal(abroad);
    expect(tradeOf(unit(GreatEngineer, beside))).to.equal(undefined);
  });

  it('should be offered in the city itself only where the rules have it', async (): Promise<void> => {
    const { abroad, game, gold, peace, tradeOf, unit } = await setUp(),
      merchant = unit(GreatMerchant, abroad.tile()),
      before = gold();

    const declared = peace();

    expect(tradeOf(merchant) === undefined).to.equal(true);
    game.rules.register(
      ...tradeMissionRules(game, { prefix: 'within', within: true })
    );
    tradeOf(merchant)!.forUnit(merchant).perform();
    expect([merchant.destroyed(), gold() - before]).to.eql([true, 21]);

    const next = unit(GreatMerchant, abroad.tile()),
      mission = tradeOf(next)!;

    game.interactions.unregister(declared);
    mission.perform();
    expect([next.destroyed(), gold() - before]).to.eql([false, 21]);
  });

  it('should not be offered from further away, nor with no moves left, nor towards its own city', async (): Promise<void> => {
    const { beside, home, peace, tradeOf, unit, world } = await setUp();

    peace();

    expect(tradeOf(unit(GreatMerchant, world.get(4, 0)))).to.equal(undefined);
    expect(tradeOf(unit(GreatMerchant, beside), home.tile())).to.equal(
      undefined
    );

    const tired = unit(GreatMerchant, beside);

    tired.moves().set(0);

    expect(tradeOf(tired)).to.equal(undefined);
  });

  it('should not be offered at war, nor under a ceasefire alone', async (): Promise<void> => {
    const { beside, game, player, rival, tradeOf, unit } = await setUp(),
      merchant = unit(GreatMerchant, beside),
      ceasefire = new Ceasefire(player, rival, game.rules, game.turn);

    game.interactions.register(new War(player, rival, game.rules, game.turn));

    expect(tradeOf(merchant)).to.equal(undefined);

    game.interactions.register(ceasefire);

    expect(tradeOf(merchant)).to.equal(undefined);
  });

  it('should not be offered towards a barbarian city, nor one that has made nothing yet', async (): Promise<void> => {
    const { abroad, beside, game, peace, rival, tradeOf, unit } = await setUp(),
      merchant = unit(GreatMerchant, beside);

    peace();
    game.extension(outputHistory).forget(abroad);

    expect(tradeOf(merchant)).to.equal(undefined);

    game.extension(outputHistory).forCity(abroad).record(5, 1);
    rival.setCivilization(new Barbarian());

    expect(tradeOf(merchant)).to.equal(undefined);
  });

  it("should bring the rival city's trade over its last turns as gold, set up no trade route and use the great person up", async (): Promise<void> => {
    const { abroad, beside, game, gold, peace, rival, tradeOf, traded, unit } =
        await setUp(),
      merchant = unit(GreatMerchant, beside);

    peace();
    merchant.action(tradeOf(merchant)!);

    expect(gold()).to.equal(21);
    expect(gold(rival)).to.equal(0);
    expect(merchant.destroyed()).to.equal(true);
    expect(traded).to.eql([[merchant, abroad, 21]]);
    expect(game.tradeRoutes.entries()).to.eql([]);
  });

  it('should take the first answer that is a number, in whole gold', async (): Promise<void> => {
    const { beside, game, gold, peace, tradeOf, unit } = await setUp(),
      merchant = unit(GreatMerchant, beside);

    peace();
    game.rules.register(
      new GreatPersonTradeMission(new Effect((): number => 33.7)),
      ...tradeMissionFromHistory(game, { prefix: 'test' })
    );
    merchant.action(tradeOf(merchant)!);

    expect(gold()).to.equal(33);
  });

  it('should do nothing once the city is no longer one it can trade with: taken, or its player now at war', async (): Promise<void> => {
    const { abroad, beside, game, gold, peace, player, tradeOf, traded, unit } =
        await setUp(),
      merchant = unit(GreatMerchant, beside),
      other = unit(GreatMerchant, beside);

    const treaty = peace(),
      mission = tradeOf(merchant)!,
      second = tradeOf(other)!;

    // Captured by the merchant's own player on the way.
    abroad.capture(player);
    merchant.action(mission);

    expect(merchant.destroyed()).to.equal(false);

    // Its rival's again, now at war.
    abroad.capture(treaty.players()[1]);
    treaty.expire();
    game.interactions.register(
      new War(player, treaty.players()[1], game.rules, game.turn)
    );
    other.action(second);

    expect(other.destroyed()).to.equal(false);
    expect(gold()).to.equal(0);
    expect(traded).to.eql([]);
  });
});
