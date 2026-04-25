const fs = require('fs');
let data = fs.readFileSync('lib/mock-data.ts', 'utf8');

data = data.replace(/tagline: 'Building Dreams, Delivering Reality',\r?\n\s*cities: \[\],\r?\n\s*state: 'Maharashtra',/g, "tagline: 'Building Dreams, Delivering Reality',\n    city: 'Mumbai',\n    state: 'Maharashtra',");
data = data.replace(/tagline: 'Your Home, Our Passion',\r?\n\s*cities: \[\],\r?\n\s*state: 'Maharashtra',/g, "tagline: 'Your Home, Our Passion',\n    city: 'Pune',\n    state: 'Maharashtra',");
data = data.replace(/tagline: 'Innovating Living Spaces',\r?\n\s*cities: \[\],\r?\n\s*state: 'Delhi',/g, "tagline: 'Innovating Living Spaces',\n    city: 'Delhi',\n    state: 'Delhi',");
data = data.replace(/tagline: 'Invest in Earth\. Invest in Future\.',\r?\n\s*cities: \[\],\r?\n\s*state: 'Maharashtra',/g, "tagline: 'Invest in Earth. Invest in Future.',\n    city: 'Nagpur',\n    state: 'Maharashtra',");

const propCities = {
  'prop_1': 'Mumbai', 'prop_2': 'Mumbai', 'prop_3': 'Pune', 'prop_4': 'Pune',
  'prop_5': 'Delhi', 'prop_6': 'Delhi', 'prop_7': 'Nagpur', 'prop_8': 'Nagpur',
  'prop_9': 'Nashik', 'prop_10': 'Nashik', 'prop_11': 'Mumbai', 'prop_12': 'Delhi'
};

for (const prop in propCities) {
  const city = propCities[prop];
  const regex = new RegExp(`id: '${prop}',([\\s\\S]*?)cities: \\[\\]`, 'g');
  data = data.replace(regex, `id: '${prop}',$1city: '${city}'`);
}

data = data.replace(/preferences: \{ cities: \[\], propertyType: 'Flat', budgetMin: 10000000, budgetMax: 25000000 \}/g, "preferences: { cities: ['Mumbai'], propertyTypes: ['Flat'], budgetMin: 10000000, budgetMax: 25000000 }");
data = data.replace(/preferences: \{ cities: \[\], propertyType: 'Villa', budgetMin: 20000000, budgetMax: 50000000 \}/g, "preferences: { cities: ['Pune'], propertyTypes: ['Villa'], budgetMin: 20000000, budgetMax: 50000000 }");
data = data.replace(/preferences: \{ cities: \[\], propertyType: 'Flat', budgetMin: 5000000, budgetMax: 15000000 \}/g, "preferences: { cities: ['Delhi'], propertyTypes: ['Flat'], budgetMin: 5000000, budgetMax: 15000000 }");

fs.writeFileSync('lib/mock-data.ts', data);
