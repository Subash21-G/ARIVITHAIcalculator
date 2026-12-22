import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { debounceTime } from 'rxjs';
import { RouterLink } from '@angular/router';
import { LocalStoreService } from '../core/storage/local-store';
import {
  Food,
  Entry,
  Catalog,
  Values,
  grams,
  valid,
  totals,
  portion,
  search,
  macros,
  mass,
} from './engine';
import { Data, Meal, Library, catalog } from './store';
import { regionalDishes, RegionalDish, tamilDistricts } from './regional';
import { Wearable } from './wearable';
import { download, report, source } from './reports';
const dateKey = (d = new Date()) =>
  [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
const blank = (food: Food): Entry => ({ food, q: 100, unit: 'g', edible: 100 });
const names: Record<string, string> = {
  '1008': 'Calories',
  '1003': 'Protein',
  '1005': 'Carbs',
  '1004': 'Fat',
  '1079': 'Fiber',
};
const presets: Record<string, string> = {
  '169757': 'White rice · cooked',
  '169756': 'White rice · raw',
  '173424': 'Egg · hard-boiled',
  '173944': 'Banana · raw',
  '173806': 'Peanuts · roasted',
  '171265': 'Whole milk',
};
@Component({
  imports: [FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './desk.html',
  styleUrls: ['./desk.scss', './dashboard.scss'],
})
export class Desk {
  store = inject(LocalStoreService);
  db = new Library();
  data = signal(new Data());
  cat = signal<Catalog | null>(null);
  error = signal('');
  warning = signal('');
  note = signal('');
  tabs = [
    'Food calculator',
    'Recipes',
    'Dashboard',
    'Meal tracker',
    'Compare',
    'Food database',
    'Human calculator',
    'Reports',
    'Settings',
  ];
  ta = [
    'உணவுக் கணக்கீடு',
    'சமையல்',
    'இன்றைய சுருக்கம்',
    'உணவுப் பதிவு',
    'ஒப்பிடு',
    'உணவுத் தரவு',
    'உடல் தேவை',
    'அறிக்கைகள்',
    'அமைப்புகள்',
  ];
  page = signal(2);
  dashboardPanel = signal('Overview');
  foodPanel = signal('Search');
  dashboardPanels = ['Overview', 'Nutrition', 'Water', 'Activity', 'Trends', 'Meals'];
  foodPanels = ['Search', 'Quantity', 'Meal', 'Nutrition', 'Saved'];
  openFood(food: Food) {
    this.select(food);
    this.foodPanel.set('Quantity');
  }

  query = new FormControl('', { nonNullable: true });
  term = toSignal(this.query.valueChanges.pipe(debounceTime(130)), { initialValue: '' });
  country = signal('');
  region = signal('');
  district = signal('');
  dishType = signal('');
  countries = [...new Set(regionalDishes.map((d) => d.country))].sort();
  regions = computed(() =>
    [
      ...new Set(
        regionalDishes
          .filter((d) => d.country === this.country())
          .map((d) => d.region)
          .filter(Boolean),
      ),
    ].sort(),
  );
  districts = computed(() =>
    this.country() === 'India' && this.region() === 'Tamil Nadu' ? tamilDistricts : [],
  );
  dishTypes = computed(() =>
    [
      ...new Set(
        regionalDishes
          .filter(
            (d) =>
              d.country === this.country() &&
              (!this.region() || d.region === this.region()) &&
              (!this.district() ||
                d.district === this.district() ||
                d.district === 'All districts'),
          )
          .map((d) => d.type),
      ),
    ].sort(),
  );
  selectedRegion = computed(() =>
    regionalDishes.filter(
      (d) =>
        d.country === this.country() &&
        (!this.region() || d.region === this.region()) &&
        (!this.district() || d.district === this.district() || d.district === 'All districts') &&
        (!this.dishType() || d.type === this.dishType()) &&
        [d.name, d.aliases, d.district, d.region]
          .join(' ')
          .toLowerCase()
          .includes(this.term().toLowerCase().trim()),
    ),
  );
  chooseCountry(country: string) {
    this.country.set(country);
    this.region.set('');
    this.district.set('');
    this.dishType.set('');
    this.limit.set(12);
  }
  chooseRegion(region: string) {
    this.region.set(region);
    this.district.set('');
    this.dishType.set('');
    this.limit.set(12);
  }
  tamilNadu() {
    this.query.setValue('');
    this.chooseCountry('India');
    this.chooseRegion('Tamil Nadu');
  }
  openDish(dish: RegionalDish) {
    const record = this.foods().find((f) => f.id === dish.record);
    if (record) {
      this.openFood(record);
      return;
    }
    if (this.items().length) {
      this.note.set(
        'Save and reset your current meal or recipe before starting a regional recipe.',
      );
      return;
    }
    this.go(1);
    this.mealName = dish.name;
    this.country.set('');
    this.query.setValue('');
    this.note.set(
      'Add ingredients and cooked weight for ' +
        dish.name +
        '. Regional nutrition values are unavailable; calculate from your own recipe.',
    );
  }
  category = signal('');
  state = signal('');
  filter = signal('All');
  limit = signal(12);
  foods = computed(() => [...this.data().custom, ...(this.cat()?.foods ?? [])]);
  categories = computed(() => [...new Set(this.foods().map((f) => f.category))].sort());
  states = computed(() => [...new Set(this.foods().map((f) => f.state))].sort());
  results = computed(() => {
    const d = this.data(),
      mode = this.filter(),
      list = mode === 'Recent' ? d.recent : d.favorites;
    const filtered = this.foods().filter(
      (f) =>
        (!this.category() || this.category() === f.category) &&
        (!this.state() || this.state() === f.state) &&
        (mode === 'All' || (mode === 'Frequent' ? d.usage[f.id] : list.includes(f.id))),
    );
    if (mode === 'Recent') filtered.sort((a, b) => list.indexOf(a.id) - list.indexOf(b.id));
    if (mode === 'Frequent') filtered.sort((a, b) => d.usage[b.id] - d.usage[a.id]);
    return search(filtered, this.term());
  });
  draft = signal<Entry | null>(null);
  items = signal<Entry[]>([]);
  editing = signal(-1);
  view = signal<'meal' | 'food'>('food');
  units = computed(() => Object.keys({ ...mass, ...this.draft()?.food.units }));
  variants = computed(() => {
    const f = this.draft()?.food;
    if (!f) return [];
    const key = f.name.split(',')[0].toLowerCase();
    return this.foods().filter(
      (x) => x.category === f.category && x.name.split(',')[0].toLowerCase() === key,
    );
  });
  weight = computed(() => {
    const d = this.draft();
    return d ? grams(d) : NaN;
  });
  valid = valid;
  grams = grams;
  macros = macros;
  source = source;
  keys = Object.keys;
  fmt(x?: number) {
    return x == null || !Number.isFinite(x)
      ? '—'
      : x > 0 && x < 0.001
        ? '<0.001'
        : x.toLocaleString('en-IN', { maximumFractionDigits: 3 });
  }
  label(f: Food) {
    return presets[f.id] || f.name;
  }
  def(k: string) {
    return this.cat()!.defs[k];
  }
  title(k: string) {
    return names[k] || this.def(k)[0];
  }
  mealName = '';
  yieldG = signal(0);
  servings = signal(1);
  size = signal(100);
  basis = signal('Whole recipe');
  factor = computed(() => {
    if (this.page() !== 1 || this.basis() === 'Whole recipe') return 1;
    if (this.basis() === 'Per serving')
      return valid(this.servings()) && this.servings() >= 1 ? 1 / this.servings() : NaN;
    return this.basis() === 'Per 100 g'
      ? valid(this.yieldG())
        ? 100 / this.yieldG()
        : NaN
      : portion(this.yieldG(), this.size());
  });
  slot = 'Breakfast';
  date = signal(dateKey());
  period = signal(1);
  water = 0;
  wearable = new Wearable();
  ngOnDestroy() {
    this.wearable.disconnect();
  }
  steps = 0;
  days = computed(() =>
    Array.from({ length: 7 }, (_, i) => {
      const day = new Date((this.date() || dateKey()) + 'T12:00:00');
      day.setDate(day.getDate() - i);
      const key = dateKey(day);
      const meals = this.data().logs.filter((m) => m.date === key);
      const total = totals(meals.flatMap((m) => m.items));
      return {
        key,
        calories: total.n[1008],
        partial: total.partial('1008'),
        water: this.data().water[key] || 0,
        steps: this.data().steps[key],
      };
    }),
  );
  today = () => dateKey();
  abs = Math.abs;
  chronologicalDays = computed(() => [...this.days()].reverse());
  percent(value: number | undefined, goal: number) {
    return Math.max(0, Math.min(100, ((value || 0) / goal) * 100));
  }
  selectDay(day: string) {
    if (!day || day > dateKey()) return;
    this.date.set(day);
    this.steps = this.data().steps[day] || 0;
  }
  shiftDay(offset: number) {
    const day = new Date(this.date() + 'T12:00:00');
    day.setDate(day.getDate() + offset);
    this.selectDay(dateKey(day));
  }
  mealSlots = ['Breakfast', 'Morning snacks', 'Lunch', 'Evening snacks', 'Dinner', 'Other'];
  mealCount(slot: string) {
    return this.logs().filter((m) => m.slot === slot).length;
  }
  mealCalories(meal: Meal) {
    return totals(meal.items).n[1008];
  }
  setSteps() {
    if (this.date() && Number.isSafeInteger(this.steps) && this.steps >= 0)
      this.save({ steps: { ...this.data().steps, [this.date()]: this.steps } });
  }
  savePulse() {
    const bpm = this.wearable.bpm();
    if (bpm !== null) this.save({ pulse: { ...this.data().pulse, [dateKey()]: bpm } });
  }
  adjustWater(amount: number) {
    if (!this.date() || !Number.isFinite(amount) || Math.abs(amount) > 10000 || amount === 0)
      return;
    this.save({
      water: {
        ...this.data().water,
        [this.date()]: Math.max(0, (this.data().water[this.date()] || 0) + amount),
      },
    });
  }
  logs = computed(() => {
    const end = this.date();
    if (!end) return [];
    const start = new Date(end + 'T12:00:00');
    start.setDate(start.getDate() - (this.page() === 7 ? this.period() - 1 : 0));
    return this.data().logs.filter((m) => m.date! >= dateKey(start) && m.date! <= end);
  });
  tracking = computed(() => [2, 3, 7].includes(this.page()));
  shown = computed(() => {
    if (this.tracking()) return this.logs().flatMap((l) => l.items);
    const d = this.draft();
    if (this.view() === 'food' && this.page() !== 1) return d && valid(this.weight()) ? [d] : [];
    return this.items().map((e, i) => (this.editing() === i && d && valid(this.weight()) ? d : e));
  });
  summary = computed(() =>
    totals(valid(this.factor()) ? this.shown() : [], valid(this.factor()) ? this.factor() : 1),
  );
  groups = computed(() => {
    const g: Record<string, string[]> = {
      'Energy & composition': [],
      Vitamins: [],
      Minerals: [],
      'Fatty acids': [],
      'Amino acids': [],
    };
    for (const k of Object.keys(this.cat()?.defs ?? {})) {
      if (macros.includes(k)) continue;
      const i = Number(k);
      g[
        i >= 1210 && i <= 1235
          ? 'Amino acids'
          : i >= 1253 && i <= 1412
            ? 'Fatty acids'
            : i >= 1087 && i <= 1103
              ? 'Minerals'
              : (i >= 1104 && i <= 1200) || i === 1242 || i === 1246
                ? 'Vitamins'
                : 'Energy & composition'
      ].push(k);
    }
    return g;
  });
  goal = computed<Values>(() => ({
    1008: this.data().target,
    1003: 50,
    1005: 275,
    1004: 78,
    1079: 28,
    ...this.data().targets,
    1087: 1300,
    1089: 18,
    1092: 4700,
    1093: 2300,
    1114: 20,
    1162: 90,
  }));
  ring = computed(() => {
    const n = this.summary().n;
    const a = n[1003] * 4,
      b = n[1005] * 4,
      c = n[1004] * 9,
      s = a + b + c;
    return s
      ? 'conic-gradient(#59deb2 ' +
          (100 * a) / s +
          '%,#ffc566 0 ' +
          (100 * (a + b)) / s +
          '%,#a3aaff 0)'
      : '#789c90';
  });
  constructor() {
    this.init();
  }
  async init() {
    try {
      this.data.set(await this.db.open());
    } catch {
      this.warning.set('Storage unavailable. Changes will only last this session.');
    }
    try {
      const c = await catalog();
      this.cat.set(c);
      this.select(c.foods[0]);
    } catch {
      this.error.set('Food catalog unavailable. Reconnect and reload.');
    }
  }
  save(p: Partial<Data>) {
    this.data.update((d) => ({ ...d, ...p }));
    this.db
      .write(this.data())
      .catch(() => this.warning.set('Could not save. Check browser storage.'));
  }
  go(i: number) {
    if (i === 1) this.view.set('meal');
    this.page.set(i);
    this.dashboardPanel.set('Overview');
    this.foodPanel.set('Search');
    this.note.set('');
    if (i === 2) this.selectDay(dateKey());
    if (i === 0) this.view.set(this.items().length ? 'meal' : 'food');
  }
  select(f: Food) {
    this.draft.set(blank(f));
    this.view.set(this.editing() >= 0 ? 'meal' : 'food');
    this.note.set('');
  }
  change(p: Partial<Entry>) {
    this.draft.update((d) => (d ? { ...d, ...p } : null));
    if (this.editing() < 0) this.view.set('food');
  }
  favorite(f: Food) {
    const a = this.data().favorites;
    this.save({ favorites: a.includes(f.id) ? a.filter((x) => x !== f.id) : [f.id, ...a] });
  }
  add() {
    const d = this.draft();
    if (!d || !valid(this.weight())) return;
    const i = this.editing(),
      id = d.food.id,
      a = this.data();
    this.items.update((rows) => (i < 0 ? [...rows, d] : rows.map((e, j) => (i === j ? d : e))));
    this.save({
      recent: [id, ...a.recent.filter((v) => v !== id)].slice(0, 30),
      usage: { ...a.usage, [id]: (a.usage[id] || 0) + 1 },
    });
    this.editing.set(-1);
    this.view.set('meal');
    this.foodPanel.set('Meal');
    this.note.set('');
  }
  edit(i: number) {
    this.editing.set(i);
    this.draft.set(this.items()[i]);
    this.foodPanel.set('Quantity');
    this.view.set('meal');
  }
  remove(i: number) {
    this.editing.set(-1);
    this.items.update((a) => a.filter((_, j) => i !== j));
    this.view.set('meal');
  }
  duplicate(i: number) {
    this.items.update((a) => [...a, { ...a[i] }]);
  }
  clear() {
    this.items.set([]);
    this.editing.set(-1);
    this.mealName = '';
    this.yieldG.set(0);
    this.servings.set(1);
    this.basis.set('Whole recipe');
    this.view.set('food');
    this.select(this.cat()!.foods[0]);
  }
  single(e: Entry) {
    return totals([e]);
  }
  snapshot(): Meal {
    return {
      name: this.mealName.trim() || this.slot,
      items: this.items(),
      ...(this.page() === 1 ? { yieldG: this.yieldG(), servings: this.servings() } : {}),
    };
  }
  saveMeal() {
    this.save({ saved: [this.snapshot(), ...this.data().saved] });
    this.note.set('Saved on this device');
  }
  load(m: Meal) {
    this.clear();
    this.items.set(m.items);
    this.mealName = m.name;
    this.yieldG.set(m.yieldG || 0);
    this.servings.set(m.servings || 1);
    this.go(m.yieldG ? 1 : 0);
    this.foodPanel.set('Meal');
    this.view.set('meal');
  }
  discard(m: Meal, key: 'saved' | 'logs') {
    this.save({ [key]: this.data()[key].filter((x) => x !== m) });
  }
  log() {
    this.save({
      logs: [{ ...this.snapshot(), slot: this.slot, date: this.date() }, ...this.data().logs],
    });
    this.note.set('Logged ' + this.slot + ' · ' + this.date());
  }
  compare = signal('100 g');
  columns = computed(() =>
    this.items().map((e) => {
      const k = e.food.n[1008];
      const weight =
        this.compare() === '100 g'
          ? 100
          : this.compare() === '100 kcal'
            ? valid(k)
              ? 10000 / k
              : NaN
            : grams(e);
      return valid(weight) ? totals([e], weight / grams(e)) : null;
    }),
  );
  barcode = '';
  scanMessage = '';
  barcodeSupported = 'BarcodeDetector' in window;
  async scan(input: HTMLInputElement) {
    const file = input.files?.[0];
    if (!file) return;
    try {
      const Detector = (
        window as unknown as {
          BarcodeDetector: new () => {
            detect: (img: ImageBitmap) => Promise<{ rawValue: string }[]>;
          };
        }
      ).BarcodeDetector;
      const image = await createImageBitmap(file);
      try {
        const result = await new Detector().detect(image);
        this.barcode = result.find((x) => /^[0-9]{8,14}$/.test(x.rawValue))?.rawValue || '';
      } finally {
        image.close();
      }
      this.lookup();
    } catch {
      this.scanMessage = 'Could not read barcode. Enter the digits manually.';
    }
    input.value = '';
  }
  lookup() {
    if (!/^[0-9]{8,14}$/.test(this.barcode)) {
      this.scanMessage = 'Enter 8–14 digits.';
      return;
    }
    const food = this.data().custom.find((x) => x.barcode === this.barcode);
    if (food) {
      this.go(0);
      this.openFood(food);
    } else {
      this.scanMessage = 'No saved label. Enter package values below.';
    }
  }
  customName = '';
  aliases = '';
  base = '100 g';
  baseWeight = 100;
  custom: Values = {};
  customId = '';
  prep = 'as listed';
  editCustom(f?: Food) {
    this.barcode = f?.barcode || '';
    this.scanMessage = '';
    this.customName = f?.name ?? '';
    this.aliases = f?.aliases ?? '';
    this.base = '100 g';
    this.baseWeight = 100;
    this.custom = { ...f?.n };
    this.customId = f?.id ?? '';
    this.prep = f?.state ?? 'as listed';
  }
  saveCustom() {
    const w = this.base === '100 g' ? 100 : this.baseWeight,
      n: Values = {},
      units: Values = {};
    if (!valid(w) || w < 0.000001 || !this.customName.trim())
      return this.note.set('Enter a name and positive reference weight.');
    for (const [k, x] of Object.entries(this.custom)) {
      if (x == null) continue;
      if (!Number.isFinite(x) || x < 0 || x > 1e9) return this.note.set('Check nutrient amounts.');
      n[k] = (x * 100) / w;
    }
    if (!Object.keys(n).length) return this.note.set('Enter at least one nutrient.');
    if (this.base === '100 ml') {
      units['ml'] = w / 100;
      units['L'] = w * 10;
    } else if (this.base !== '100 g') units[this.base] = w;
    const old = this.data().custom.find((f) => f.id === this.customId);
    if (
      this.barcode &&
      (!/^[0-9]{8,14}$/.test(this.barcode) ||
        this.data().custom.some((f) => f.id !== this.customId && f.barcode === this.barcode))
    )
      return this.note.set('Check barcode digits or edit the existing label.');
    const f: Food = {
      barcode: this.barcode,
      name: this.customName.trim(),
      aliases: this.aliases,
      category: 'My labels',
      state: this.prep,
      n,
      units: old && this.base === '100 g' ? old.units : units,
      id: this.customId || crypto.randomUUID(),
      source: 'User label · ' + dateKey(),
    };
    this.save({ custom: [f, ...this.data().custom.filter((x) => x.id !== f.id)] });
    this.editCustom();
    this.go(0);
    this.openFood(f);
  }
  deleteCustom(f: Food) {
    this.save({ custom: this.data().custom.filter((x) => x !== f) });
    if (this.draft()?.food.id === f.id) this.select(this.cat()!.foods[0]);
    this.editCustom();
  }
  age = 30;
  kg = 65;
  cm = 165;
  sex = -161;
  activity = 1.375;
  aim = 0;
  get human() {
    if (!(
      this.age >= 19 &&
      this.age <= 78 &&
      this.kg >= 35 &&
      this.kg <= 250 &&
      this.cm >= 130 &&
      this.cm <= 220
    ))
      return null;
    const bmi = this.kg / (this.cm / 100) ** 2,
      bmr = 10 * this.kg + 6.25 * this.cm - 5 * this.age + this.sex,
      tdee = bmr * this.activity;
    const kcal = Math.round(tdee * (1 + (bmi < 18.5 && this.aim < 0 ? 0 : this.aim)));
    if (kcal < 1500 || kcal > 4500) return null;
    return {
      bmi,
      bmr,
      tdee,
      kcal,
      protein: (kcal * 0.2) / 4,
      carbs: (kcal * 0.5) / 4,
      fat: (kcal * 0.3) / 9,
      fiber: (14 * kcal) / 1000,
    };
  }
  exportRows() {
    const title = this.tracking()
      ? this.date() + ' · ' + (this.page() === 7 ? this.period() : 1) + ' day(s)'
      : this.page() === 1
        ? this.mealName +
          ' · Ingredient estimate · ' +
          this.basis() +
          ' · cooked ' +
          this.yieldG() +
          ' g · ' +
          this.servings() +
          ' servings · portion ' +
          this.factor() * this.yieldG() +
          ' g'
        : this.view() === 'food'
          ? 'Food'
          : this.mealName || 'Meal';
    const rows = report(
      title,
      this.shown(),
      this.summary(),
      this.cat()!.defs,
      this.data().currency,
    );
    if (this.tracking())
      rows.push(
        ['Date', 'Meal time', 'Name'],
        ...this.logs().map((x) => [x.date!, x.slot!, x.name]),
      );
    return rows;
  }
  download = download;
  async copy() {
    try {
      await navigator.clipboard.writeText(
        this.exportRows()
          .map((r) => r.join(' · '))
          .join('\n'),
      );
      this.note.set('Copied');
    } catch {
      this.note.set('Clipboard unavailable. Try CSV.');
    }
  }
  printed = signal<string[][]>([]);
  print() {
    this.printed.set(this.exportRows());
    setTimeout(() => window.print());
  }
  more = (n: number) => n + 12;
  choose(id: string) {
    const food = this.variants().find((f) => f.id === id);
    if (food)
      this.change({
        food,
        unit: 'g',
        q: valid(this.weight()) ? this.weight() : 100,
        edible: 100,
        price: undefined,
        pack: undefined,
      });
  }
  drink() {
    if (valid(this.water)) this.adjustWater(this.water);
    this.water = 0;
  }
  comparisonKeys = computed(() => [
    ...new Set([...macros, ...this.columns().flatMap((c) => Object.keys(c?.n ?? {}))]),
  ]);
  maximum(k: string) {
    return Math.max(...this.columns().map((c) => c?.n[k] || 0)) || 1;
  }
  preparations = [
    'as listed',
    'raw',
    'boiled',
    'steamed',
    'roasted',
    'grilled',
    'fried',
    'baked',
    'dried',
    'soaked',
    'sprouted',
    'cooked',
  ];
  applyTarget() {
    const h = this.human;
    if (h) {
      this.save({
        target: h.kcal,
        targets: { 1003: h.protein, 1005: h.carbs, 1004: h.fat, 1079: h.fiber },
      });
      this.go(2);
    }
  }
}
