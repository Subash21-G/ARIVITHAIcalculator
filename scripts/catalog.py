import zipfile, csv, io, re, json, datetime, sys
z=zipfile.ZipFile(sys.argv[1])
def rows(table):
    return csv.DictReader(io.TextIOWrapper(z.open(next(n for n in z.namelist() if n.endswith('/'+table+'.csv'))),encoding='utf8'))
cats={r['id']:r['description'] for r in rows('food_category')}
defs={r['id']:[r['name'],r['unit_name'].lower().replace('ug','µg')] for r in rows('nutrient')}
aliases={'rice':'arisi sadham சாதம் அரிசி','peanuts':'groundnut verkadalai வேர்க்கடலை','bananas':'vazhaipazham வாழைப்பழம்','egg':'muttai முட்டை','eggs':'muttai முட்டை','milk':'paal பால்','onions':'vengayam வெங்காயம்','tomatoes':'thakkali தக்காளி','wheat':'gothumai கோதுமை','chickpeas':'kondakadalai கொண்டைக்கடலை','mungo beans':'urad dal உளுந்து','mung beans':'moong dal பாசிப்பயறு','pigeon peas':'toor dal துவரம்','sesame seeds':'ellu எள்','eggplant':'brinjal கத்திரிக்காய்','yogurt':'curd தயிர்','mangos':'mango மாம்பழம்','water':'thanneer தண்ணீர்'}
foods={}
for r in rows('food'):
    i=r['fdc_id']; name=r['description']; key=name.lower().split(',')[0]
    prep=re.search(r'\b(uncooked|raw|boiled|steamed|roasted|grilled|fried|baked|dried|soaked|sprouted)\b',name.lower())
    state=prep[0] if prep else 'cooked' if re.search(r'\bcooked\b',name.lower()) else 'as listed'
    foods[i]=dict(id=i,name=name,category=cats[r['food_category_id']],state=state,aliases=aliases.get(key,''),units={},n={})
for r in rows('food_nutrient'):
    if r['amount']: foods[r['fdc_id']]['n'][r['nutrient_id']]=float(r['amount'])
for r in rows('food_portion'):
    label=r['modifier'].strip()
    if label and float(r['amount'])>0 and float(r['gram_weight'])>0:
        foods[r['fdc_id']]['units'].setdefault(label,float(r['gram_weight'])/float(r['amount']))
if len(sys.argv)>2:
    z=zipfile.ZipFile(sys.argv[2])
    cats=dict(tuple(r.values()) for r in rows('wweia_food_category'))
    aliases.update({'idli':'idly இட்லி','dosa':'dosai தோசை','sambar':'sambhar சாம்பார்','cheese':'','biryani':'biriyani பிரியாணி'})
    for r in rows('food'):
        i=r['fdc_id']; name=r['description']; key=name.lower().split(',')[0]
        state=re.search(r'\b(raw|boiled|steamed|roasted|grilled|fried|baked|dried|soaked|sprouted|cooked)\b',name.lower())
        foods[i]=dict(id=i,name=name,category=cats[r['food_category_id']],state=state[0] if state else 'as listed',aliases=aliases.get(key,aliases.get(key.split()[0],'')),units={},n={},survey=True)
    nbr={r['nutrient_nbr']:r['id'] for r in rows('nutrient')}
    for r in rows('food_nutrient'):
        if r['amount']: foods[r['fdc_id']]['n'][nbr[r['nutrient_id']]]=float(r['amount'])
    for r in rows('food_portion'):
        label=r['portion_description']
        if label.startswith('1 ') and float(r['gram_weight'])>0:
            foods[r['fdc_id']]['units'].setdefault(label[2:],float(r['gram_weight']))
for f in foods.values():
    u=f['units']
    if 'fl oz' in u and 'ml' not in u:
        u['ml']=u['fl oz']/29.5735295625
        u['L']=1000*u['ml']
ids=set().union(*(f['n'].keys() for f in foods.values()))
priority='169757 173424 173944 173806 171265 169756 2708346 2708347 2707430 2706538 2705740'.split()
ordered=sorted(foods.values(),key=lambda f:priority.index(f['id']) if f['id'] in priority else 10)
assert ids<=defs.keys() and foods['169757']['n']['1008']==130
print(len(foods),ordered[0]['units'],len(ids),ids-defs.keys())
with open('public/foods.json','w',encoding='utf8') as out:
    json.dump(dict(date=str(datetime.date.today()),defs={i:defs[i] for i in sorted(ids)},foods=ordered),out,separators=(',',':'),ensure_ascii=False)
