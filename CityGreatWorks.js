"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cityGreatWorks = exports.CityGreatWorksRegistry = exports.CityGreatWorks = void 0;
const DataObject_1 = require("@civ-clone/core-data-object/DataObject");
const EntityRegistry_1 = require("@civ-clone/core-registry/EntityRegistry");
const Extension_1 = require("@civ-clone/core-game/Extension");
/**
 * The great works made in a city for good (`CreateGreatWork`), how many. They are no units: what each adds is the
 *  glue's, through `GreatWorkYield`. The record stays with the city, so a city that changes hands keeps them for its new
 *  player, and goes when the city is destroyed.
 */
class CityGreatWorks extends DataObject_1.DataObject {
    constructor(city) {
        super();
        this._count = 0;
        this._city = city;
        this.addKey('city', 'count');
    }
    /** One more great work has been made. */
    add() {
        this._count += 1;
    }
    city() {
        return this._city;
    }
    count() {
        return this._count;
    }
}
exports.CityGreatWorks = CityGreatWorks;
class CityGreatWorksRegistry extends EntityRegistry_1.EntityRegistry {
    constructor() {
        super(CityGreatWorks);
        // A record's city never changes, so nothing needs re-filing.
        this._byCity = this.index((works) => works.city());
    }
    /** The city's record, if a great work has been made there: reading never makes one. */
    getByCity(city) {
        var _a;
        return (_a = this._byCity.get(city)[0]) !== null && _a !== void 0 ? _a : null;
    }
    /** How many great works have been made in `city`. */
    count(city) {
        var _a, _b;
        return (_b = (_a = this.getByCity(city)) === null || _a === void 0 ? void 0 : _a.count()) !== null && _b !== void 0 ? _b : 0;
    }
    /** The city's record, made the first time it is asked for: only to add to it, as one made is saved. */
    forCity(city) {
        const existing = this.getByCity(city);
        if (existing !== null) {
            return existing;
        }
        const works = new CityGreatWorks(city);
        this.register(works);
        return works;
    }
    /** Forgets the city's record, as when the city is destroyed. */
    forget(city) {
        const works = this.getByCity(city);
        if (works !== null) {
            this.unregister(works);
        }
    }
}
exports.CityGreatWorksRegistry = CityGreatWorksRegistry;
/** Each city's great works, saved with the game. */
exports.cityGreatWorks = (0, Extension_1.defineExtension)('base-unit-action-great-person:great-works', {
    create: () => new CityGreatWorksRegistry(),
    disposition: 'state',
});
exports.default = CityGreatWorks;
//# sourceMappingURL=CityGreatWorks.js.map