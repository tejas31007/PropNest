const fs = require('fs');
let data = fs.readFileSync('lib/mock-data.ts', 'utf8');

data = data.replace(/preferences: \{ cities:/g, "preferences: { lookingTo: 'buy', cities:");

const am = {
  'prop_1': "['Sea View', 'Gym', 'Swimming Pool', '24/7 Security', 'Club House']",
  'prop_2': "['Furnished', 'AC', 'Elevator', 'Metro Nearby']",
  'prop_3': "['Private Pool', 'Garden', 'Smart Home', 'Home Theatre']",
  'prop_4': "['Coworking Space', 'Gym', 'Park', 'EV Charging']",
  'prop_5': "['Golf Course Facing', 'Jacuzzi', 'Basement Parking', 'Wine Cellar']",
  'prop_6': "['Club House', 'Tennis Court', 'High Speed Elevators']",
  'prop_7': "['Water Well', 'Fencing', 'Main Road Access']",
  'prop_8': "['Gated Community', 'Concrete Roads', 'Street Lights']",
  'prop_9': "['Hill View', 'Balcony', 'Parking', 'Garden']",
  'prop_10': "['Vineyard', 'Infinity Pool', 'Staff Quarters', 'Solar Power']",
  'prop_11': "['Security', 'Lift', 'Water Supply']",
  'prop_12': "['Main Road Facing', 'High Footfall', 'Parking']"
};

for (const p in am) {
  const code = am[p];
  const regex = new RegExp(`(id: '${p}',[\\s\\S]*?bathrooms: \\d+,)`);
  data = data.replace(regex, `$1\n    amenities: ${code},`);
}

fs.writeFileSync('lib/mock-data.ts', data);
