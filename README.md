# base-unit-action-great-person

Great people's orders for [civ-clone](https://civ.one), on
[core-great-person](https://github.com/civ-clone/core-great-person). Importing it registers nothing.

- **`CompleteResearch`:** a Great Scientist adds research to its player's, and is used up. By default it adds what is
  left of the advance being researched, so the advance is finished whatever the set's costs, as Darwin's Voyage does.
  `researchRules(game)` offers it on the unit's own tile, with moves left, researching or not: with nothing being
  researched a page has the player choose an advance first, and given with none chosen it does nothing and keeps the
  great person.
- **`GreatPersonResearch`** (`[Unit, PlayerResearch] → number`): how much it adds. `researchWhatIsLeft()` is the
  default, for a set's glue to name.
- **`HurryBuild`:** a Great Engineer in one of its player's cities adds shields to what the city is building, with
  `CityBuild#add` as a Caravan does, and is used up. `hurryRules(game)` offers it on the unit's own tile, with moves
  left, while the city has something left to build. Several can hurry one build; what happens if the build changes
  afterwards is the set's own rules'.
- **`GreatPersonHurry`** (`[Unit, City] → number`): how many shields it adds, never more than is left. Without a rule,
  what is left (`hurryWhatIsLeft(game)`); `hurryBySize(game, { base, perSize })` gives `base + perSize × size`.
- **`TradeMission`:** a Great Merchant beside a rival's city at peace with its player (base-diplomacy's
  `hasTreatyLevel(…, TreatyLevel.Peace)`: not at war, and not a ceasefire alone), not a barbarian's, brings its player
  gold, and is used up. It sets up no trade route and gives no research, and never needs to enter the city:
  `tradeMissionRules(game)` offers it towards the city's tile from a land tile beside it, as a Caravan's trade route.
  With `within: true`, as in Civilization IV, one that's in the city is offered it there too.
  It is asked again as it is done, so a city taken on the way, or a peace broken, means nothing is done.
- **`GreatPersonTradeMission`** (`[Unit, City] → number`): how much gold. Without a rule, what the rival's city made of
  the yield its history records ([core-great-person](https://github.com/civ-clone/core-great-person)'s `history`, its
  trade over its last 8 turns in the Civilization and Civilization II glue), `tradeMissionFromHistory(game)`. Not
  offered while that is nothing.
- **`GreatPersonHurried`** and **`GreatPersonTraded`:** processed after each, for notices and computer players.
- **`StartGoldenAge`:** great people on one tile start a golden age together
  ([base-golden-age](https://github.com/civ-clone/base-golden-age)), counted as one from great people.
  `goldenAgeRules(game)` offers it to any great person but the General, on its own tile with moves left, when its
  player's great people there are enough for their `GoldenAgeRequirement` (an Artist counting as two). The order uses
  the great person given it and as many of the others as it takes, Artists last, never more than needed. A game that
  goes by something else gives its own `choose`: Civilization IV's are from anywhere, each of a different kind.
- **`JoinAsGreatPerson`:** a great person in one of its player's cities joins it for good, counted in the city's saved
  record (core-great-person's `addJoined`), and is used up. `joinRules(game)` offers it to every kind (`joiningKinds`)
  on its own tile with moves left. Its class name is its own, as base-unit-action-join-city's `JoinCity` is the
  Settlers'.
- **`GreatPersonJoinedYield`** (`[City, Kind, count] → Yield | Yield[]`): what those of a kind who joined add.
  `joinedYieldRules(game)` adds them all as a plain city `Yield` rule, before any modifier, so the city's buildings
  multiply them as they do specialists' output; they are no specialists, so they are no citizens and earn no great
  person points. `joinedAsSpecialists([[Kind, Yield, perSpecialist], …])` gives as much as three of each kind's
  specialists make.
- **`joinedGeneralRules(game, { Veteran })`:** a unit built in a city a General has joined starts as a veteran, granted
  through core-unit-promotion's `grantPromotion` as Barracks grant it (`building`, with the General's kind as the
  source), so an add-on such as Promotions can give experience in its place. Only a unit that can attack, and after the
  set's own rules, so one its Barracks made a veteran isn't made one twice.
- **`BuildGreatImprovement`:** a great person builds its kind's great tile improvement
  ([base-great-improvement](https://github.com/civ-clone/base-great-improvement)) on its tile at once, owned by its
  player, and is used up: the Scientist an Academy, the Engineer a Manufactory, the Merchant a Customs House, the Artist
  a Landmark and the General a Citadel (`greatImprovementsOf`). `improveRules(game)` offers it on its own tile with
  moves left, where its player may build one (`mayBuildGreatImprovement`), and asks again as it is done.
- **`GreatPersonJoined`** and **`GreatImprovementBuilt`:** processed after each, for notices and computer players.
- **`CreateGreatWork`:** a great person in one of its player's cities makes a great work there for good, counted in the
  city's saved record (`cityGreatWorks`), and is used up. Unlike joining, it adds nothing of its kind's: what each
  great work adds is a rule's. `registerGreatWorks(game)` registers the record's class and offers it to a Great Artist
  (other `kinds` if given) on its own tile with moves left. A city that is taken keeps its great works, and one destroyed
  loses them. Nothing registers it by default: a glue does, such as Great People's with Culture.
- **`GreatWorkYield`** (`[City, count] → Yield | Yield[]`): what a city's great works add, as a plain city yield the
  city's modifiers multiply. `greatWorkYieldOf(Culture, 6)` gives 6 culture for each.
- **`GreatWorkCreated`:** processed after one is made, for notices and computer players.
- **`greatPersonUnitRules()`:** what a great person is as a unit. It never fights (`NonCombatant`), isn't held up by zones of control (`IgnoresZoneOfControl`), and each kind has
  attack 0, defence 1 and sight 1, moving 1 a turn, or 2 for the General. `traits` gives them more, such as
  base-unit-action-bribe-unit's `Unbribable` and base-unit-action-rules' `NoHomeCity` where the game has them.

## Building and testing

```bash
pnpm install --ignore-scripts
npm run build
npm test
```
