const fs = require('fs');
let data = fs.readFileSync('lib/mock-data.ts', 'utf8');

data = data.replace(/cities: \[\'([^\']+)\'\]/g, "city: '$1'");
data = data.replace(/preferences: \{ city: \'([^\']+)\', propertyType: \'([^\']+)\'/g, "preferences: { cities: ['$1'], propertyTypes: ['$2']");

fs.writeFileSync('lib/mock-data.ts', data);
