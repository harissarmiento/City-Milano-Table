import type { CatalogItem, CourseId } from "./types";

type Food = {
  id: string;
  name: string;
  hudName?: string;
  course: CourseId;
  group: string;
  price: string;
  aliases?: string[];
};

const FOOD: Food[] = [
  { id: "taste-kala", name: "Degustazione Kala", course: "antipasti", group: "Tasting Menus", price: "€110", aliases: ["kala", "tasting vegetarian", "menu vegetariano"] },
  { id: "taste-pellegrino", name: "Degustazione Monte Pellegrino", course: "antipasti", group: "Tasting Menus", price: "€130", aliases: ["monte pellegrino", "tasting meat", "menu carne"] },
  { id: "taste-marina", name: "Degustazione Marina", course: "antipasti", group: "Tasting Menus", price: "€140", aliases: ["degustazione marina", "tasting fish", "menu pesce"] },
  { id: "pair-wine", name: "Abbinamento vino", hudName: "Wine pairing", course: "vini", group: "Tasting Menus", price: "€60", aliases: ["wine pairing", "abbinamento"] },
  { id: "pair-premium", name: "Abbinamento vino Premium", hudName: "Premium wine pairing", course: "vini", group: "Tasting Menus", price: "€120", aliases: ["premium wine pairing", "abbinamento premium"] },

  { id: "king-plateau", name: "King Plateau", course: "antipasti", group: "Crudi", price: "€300", aliases: ["king plateau", "plateau king"] },
  { id: "plateau-royal", name: "Plateau Royal", course: "antipasti", group: "Crudi", price: "€200", aliases: ["plateau royal"] },
  { id: "battuta-gambero", name: "Battuta di Gambero Rosso", hudName: "Battuta Gambero Rosso", course: "antipasti", group: "Crudi", price: "€30", aliases: ["battuta gambero", "red prawn tartare passion", "battuta di gambero"] },
  { id: "crudo-2", name: "Crudo per 2 Persone", course: "antipasti", group: "Crudi", price: "€100", aliases: ["crudo per 2", "crudo per due", "crudo due persone"] },
  { id: "crudo-1", name: "Crudo per 1 Persona", course: "antipasti", group: "Crudi", price: "€40", aliases: ["crudo per 1", "crudo per uno", "crudo una persona"] },
  { id: "mix-tartare", name: "Mix Tartare", course: "antipasti", group: "Crudi", price: "€40", aliases: ["mix tartare", "tartare mista"] },
  { id: "tartare-gambero", name: "Tartare di Gambero Rosso", course: "antipasti", group: "Crudi", price: "€30", aliases: ["tartare di gambero", "tartare gambero rosso", "red prawn tartare", "tartare di gambero rosso"] },
  { id: "tartare-tonno", name: "Tartare di Tonno", course: "antipasti", group: "Crudi", price: "€26", aliases: ["tartare di tonno", "tartare tonno", "tuna tartare"] },
  { id: "tartare-salmone", name: "Tartare di Salmone e Avocado", hudName: "Tartare Salmone Avocado", course: "antipasti", group: "Crudi", price: "€26", aliases: ["tartare di salmone", "tartare salmone", "salmon tartare"] },

  { id: "scampo-l", name: "Scampo L", course: "antipasti", group: "Oysters & Fish", price: "€8", aliases: ["scampo", "scampo l", "langoustine"] },
  { id: "scampo-xl", name: "Scampo XL", course: "antipasti", group: "Oysters & Fish", price: "€13", aliases: ["scampo xl"] },
  { id: "gamberone-l", name: "Gamberone L", course: "antipasti", group: "Oysters & Fish", price: "€8", aliases: ["gamberone", "king prawn", "gamberone l"] },
  { id: "gamberone-xl", name: "Gamberone XL", course: "antipasti", group: "Oysters & Fish", price: "€12", aliases: ["gamberone xl", "king prawn xl"] },
  { id: "ostrica-goro", name: "Ostrica Goro", course: "antipasti", group: "Oysters & Fish", price: "€4", aliases: ["ostrica", "ostriche", "oyster", "oysters", "goro", "ostrica goro"] },
  { id: "ostrica-claire", name: "Ostrica Fine de Claire", course: "antipasti", group: "Oysters & Fish", price: "€6", aliases: ["fine de claire", "ostrica claire"] },
  { id: "ostrica-gilardeau", name: "Ostrica Gilardeau", course: "antipasti", group: "Oysters & Fish", price: "€7", aliases: ["gilardeau", "ostrica gilardeau"] },
  { id: "ostrica-oro", name: "Ostrica Oro", course: "antipasti", group: "Oysters & Fish", price: "€9", aliases: ["ostrica oro", "regal oro"] },
  { id: "pescato", name: "Pescato del Giorno", course: "antipasti", group: "Oysters & Fish", price: "€12/hg", aliases: ["pescato", "catch of the day", "pescato del giorno"] },
  { id: "vongola", name: "Vongola", course: "antipasti", group: "Oysters & Fish", price: "€2", aliases: ["vongola", "clam"] },
  { id: "tartufo-mare", name: "Tartufo di mare", course: "antipasti", group: "Oysters & Fish", price: "€4", aliases: ["tartufo di mare", "sea truffle"] },
  { id: "fasolaro", name: "Fasolaro", course: "antipasti", group: "Oysters & Fish", price: "€6", aliases: ["fasolaro", "smooth clam"] },
  { id: "riccio", name: "Riccio di mare", course: "antipasti", group: "Oysters & Fish", price: "€7", aliases: ["riccio", "riccio di mare", "sea urchin"] },
  { id: "caviale-10", name: "Caviale Baikal 10g", course: "antipasti", group: "Oysters & Fish", price: "€38", aliases: ["caviale", "caviale baikal", "caviale 10"] },
  { id: "caviale-100", name: "Caviale Baikal 100g", course: "antipasti", group: "Oysters & Fish", price: "€300", aliases: ["caviale 100", "baikal 100"] },

  { id: "tartare-manzo", name: "Tartare di Manzo", course: "antipasti", group: "Antipasti", price: "€28", aliases: ["tartare", "tartare di manzo", "beef tartare", "tartare manzo"] },
  { id: "carciofo", name: "Carciofo Cotto a Bassa Temperatura", hudName: "Carciofo e Tartufo", course: "antipasti", group: "Antipasti", price: "€26", aliases: ["carciofo", "artichoke"] },
  { id: "polpo", name: "Polpo, Carote e Millefoglie", hudName: "Polpo alla Brace", course: "antipasti", group: "Antipasti", price: "€30", aliases: ["polpo", "polpo alla brace", "octopus"] },
  { id: "quaglia", name: "Quaglia, Scalogno e Mirtilli", hudName: "Quaglia", course: "antipasti", group: "Antipasti", price: "€30", aliases: ["quaglia", "quail"] },
  { id: "gambero-burrata", name: "Gambero Rosso, Burrata e Caviale", hudName: "Gambero Burrata", course: "antipasti", group: "Antipasti", price: "€33", aliases: ["gambero burrata", "burrata", "gambero rosso burrata"] },
  { id: "ricciola", name: "Ricciola, Funghi e Zucca", hudName: "Ricciola", course: "antipasti", group: "Antipasti", price: "€30", aliases: ["ricciola", "amberjack"] },

  { id: "spaghetto", name: "Spaghetto Gambero Rosso", course: "primi", group: "Primi", price: "€35", aliases: ["spaghetto", "spaghetti", "spaghetto gambero", "spaghetti gambero rosso"] },
  { id: "risotto", name: "Risotto Vongole e Ricci", course: "primi", group: "Primi", price: "€35", aliases: ["risotto", "risotto vongole", "risotto vongole e ricci", "risotto ricci"] },
  { id: "fusillone", name: "Fusillone Frutti di Mare", course: "primi", group: "Primi", price: "€32", aliases: ["fusillone", "fusilli", "frutti di mare"] },
  { id: "cannellone", name: "Cannellone alla Norma", course: "primi", group: "Primi", price: "€28", aliases: ["cannellone", "norma", "cannelloni"] },
  { id: "minestra", name: "Minestra all'Aragosta", hudName: "Minestra Aragosta", course: "primi", group: "Primi", price: "€40", aliases: ["minestra", "aragosta", "lobster soup"] },
  { id: "bottone", name: "Bottone di Pasta Stracotto", hudName: "Bottone Stracotto", course: "primi", group: "Primi", price: "€32", aliases: ["bottone", "stracotto"] },

  { id: "spigola", name: "Spigola con Crema di Scalogno", hudName: "Spigola", course: "secondi", group: "Secondi", price: "€33", aliases: ["spigola", "sea bass", "branzino"] },
  { id: "ombrina", name: "Ombrina, Finocchio e Prugna", hudName: "Ombrina", course: "secondi", group: "Secondi", price: "€30", aliases: ["ombrina", "meagre"] },
  { id: "tonno", name: "Tonno, Cavolfiore e Liquirizia", hudName: "Tonno", course: "secondi", group: "Secondi", price: "€30", aliases: ["tonno", "tuna"] },
  { id: "filetto", name: "Filetto di Manzo", course: "secondi", group: "Secondi", price: "€36", aliases: ["filetto", "filetto di manzo", "beef fillet", "filet"] },
  { id: "segreto", name: "Segreto di Maialino Iberico", hudName: "Segreto Iberico", course: "secondi", group: "Secondi", price: "€34", aliases: ["segreto", "maialino", "iberico", "segreto iberico"] },
  { id: "salmone", name: "Salmone, Crème Fraîche e Caviale", hudName: "Salmone", course: "secondi", group: "Secondi", price: "€36", aliases: ["salmone", "salmon"] },

  { id: "tomahawk", name: "Tomahawk Australia Wagyu", hudName: "Tomahawk Wagyu", course: "secondi", group: "Steakhouse", price: "€30/hg", aliases: ["tomahawk", "wagyu"] },
  { id: "manzetta", name: "Manzetta Prussiana", course: "secondi", group: "Steakhouse", price: "€18/hg", aliases: ["manzetta", "prussiana"] },
  { id: "fiorentina", name: "Fiorentina di Bovino Piemontese", hudName: "Fiorentina Piemontese", course: "secondi", group: "Steakhouse", price: "€14/hg", aliases: ["fiorentina", "t bone", "tbone", "bistecca"] },
  { id: "filetto-argentino", name: "Filetto Argentino", course: "secondi", group: "Steakhouse", price: "€14/hg", aliases: ["filetto argentino", "argentino"] },

  { id: "insalata-cetriolo", name: "Insalata Cetriolo e Avocado", course: "secondi", group: "Contorni", price: "€12", aliases: ["insalata cetriolo", "cetriolo avocado"] },
  { id: "insalata-pomodoro", name: "Insalata Pomodoro e Olive", hudName: "Insalata Pomodoro", course: "secondi", group: "Contorni", price: "€14", aliases: ["insalata pomodoro", "pomodoro olive"] },
  { id: "patate", name: "Patate al Forno o Fritte", hudName: "Patate", course: "secondi", group: "Contorni", price: "€8", aliases: ["patate", "patatine", "fries", "patate fritte"] },
  { id: "verdure", name: "Verdure Grigliate", course: "secondi", group: "Contorni", price: "€12", aliases: ["verdure", "verdure grigliate", "grilled vegetables"] },
  { id: "cicoria", name: "Cicoria a Foglia Ripassata", hudName: "Cicoria", course: "secondi", group: "Contorni", price: "€8", aliases: ["cicoria"] },
  { id: "patate-tartufo", name: "Patate con Fonduta e Tartufo", hudName: "Patate Tartufo", course: "secondi", group: "Contorni", price: "€12", aliases: ["patate tartufo", "patate fonduta"] },

  { id: "dolce-lamponi", name: "Dolce ai Lamponi", course: "dolci", group: "Dolci", price: "€16", aliases: ["lamponi", "dolce lamponi", "raspberry"] },
  { id: "cheesecake", name: "Cheesecake al Caramello Salato", hudName: "Cheesecake", course: "dolci", group: "Dolci", price: "€16", aliases: ["cheesecake", "caramello salato"] },
  { id: "panna-cotta", name: "Panna Cotta al Frutto della Passione", hudName: "Panna Cotta", course: "dolci", group: "Dolci", price: "€16", aliases: ["panna cotta", "passion fruit"] },
  { id: "gran-plateau", name: "Gran Plateau di Frutta", course: "dolci", group: "Dolci", price: "€25", aliases: ["gran plateau", "plateau frutta"] },
  { id: "tortino", name: "Tortino al Cioccolato", course: "dolci", group: "Dolci", price: "€14", aliases: ["tortino", "chocolate cake", "tortino cioccolato"] },
  { id: "granita", name: "Granita di Sambuco e Menta", hudName: "Granita Sambuco", course: "dolci", group: "Dolci", price: "€14", aliases: ["granita", "sambuco"] },
  { id: "cannolo", name: "Cannolo Siciliano", course: "dolci", group: "Dolci", price: "€10", aliases: ["cannolo", "cannoli"] },
  { id: "tiramisu", name: "Tiramisù", course: "dolci", group: "Dolci", price: "€12", aliases: ["tiramisu", "tiramisu con sfera"] },
  { id: "frutta", name: "Piatto di Frutta", course: "dolci", group: "Dolci", price: "€12", aliases: ["frutta", "fruit plate", "piatto frutta"] },
  { id: "gelato", name: "Coppa con Gelato", hudName: "Gelato", course: "dolci", group: "Dolci", price: "€8", aliases: ["gelato", "coppa gelato", "ice cream"] },
];

/** EU 1169/2011 numbers printed on the City Milano menu, plus inherent allergens called out for the pass. */
const ALLERGENS: Record<string, number[]> = {
  "king-plateau": [2, 4, 6, 13, 14],
  "plateau-royal": [2, 4, 6, 13, 14],
  "battuta-gambero": [2, 8],
  "crudo-2": [2, 4, 6, 13, 14],
  "crudo-1": [2, 4, 6, 13, 14],
  "mix-tartare": [2, 4],
  "tartare-gambero": [2],
  "tartare-tonno": [4],
  "tartare-salmone": [4],
  "scampo-l": [2],
  "scampo-xl": [2],
  "gamberone-l": [2],
  "gamberone-xl": [2],
  "ostrica-goro": [14],
  "ostrica-claire": [14],
  "ostrica-gilardeau": [14],
  "ostrica-oro": [14],
  pescato: [4],
  vongola: [14],
  "tartufo-mare": [14],
  fasolaro: [14],
  "caviale-10": [4],
  "caviale-100": [4],
  "tartare-manzo": [7],
  carciofo: [3, 7],
  polpo: [14],
  quaglia: [7],
  "gambero-burrata": [2, 4, 7],
  ricciola: [4],
  spaghetto: [1, 2, 3, 7],
  risotto: [4, 7, 14],
  fusillone: [1, 2, 14],
  cannellone: [1, 7, 12],
  minestra: [1, 2, 4, 9],
  bottone: [1, 7],
  spigola: [4, 7],
  ombrina: [4],
  tonno: [4],
  filetto: [7],
  salmone: [4, 7],
  "patate-tartufo": [7],
  "dolce-lamponi": [1, 7, 8],
  cheesecake: [1, 3, 7, 8],
  "panna-cotta": [7],
  "gran-plateau": [1, 3, 7],
  tortino: [1, 3, 7],
  granita: [3, 7],
  cannolo: [1, 7],
  tiramisu: [3, 7],
  gelato: [7, 8],
};

const VEGAN = new Set(["insalata-cetriolo", "insalata-pomodoro", "verdure", "cicoria", "frutta"]);
const VEGETARIAN = new Set([
  "taste-kala",
  "carciofo",
  "cannellone",
  "insalata-cetriolo",
  "insalata-pomodoro",
  "patate",
  "verdure",
  "cicoria",
  "patate-tartufo",
  "dolce-lamponi",
  "cheesecake",
  "panna-cotta",
  "gran-plateau",
  "tortino",
  "granita",
  "cannolo",
  "tiramisu",
  "frutta",
  "gelato",
]);

export const FOOD_ITEMS: CatalogItem[] = FOOD.map((item) => {
  const vegan = VEGAN.has(item.id);
  return {
    id: item.id,
    name: item.name,
    hudName: item.hudName,
    course: item.course,
    group: item.group,
    price: item.price,
    aliases: item.aliases ?? [],
    allergens: ALLERGENS[item.id] ?? (item.course === "vini" ? [12] : []),
    vegan,
    vegetarian: vegan || VEGETARIAN.has(item.id),
    glutenFree: item.id === "tiramisu" || item.id === "gelato",
    glutenFreeOption: item.id === "cannolo",
    pricePerHg: perHg(item.price),
  };
});

function perHg(price: string): number | undefined {
  const match = price.match(/€(\d+(?:[.,]\d+)?)\/hg/);
  return match ? Number(match[1].replace(",", ".")) : undefined;
}
