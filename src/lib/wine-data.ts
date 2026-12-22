import type { CatalogItem, WineColor, WineServe } from "./types";

type WineRow = {
  id: string;
  name: string;
  hudName?: string;
  color: WineColor;
  serve: WineServe;
  price: string;
  grapes?: string;
  aliases?: string[];
  group?: string;
};

function wine(row: WineRow): CatalogItem {
  const group =
    row.group ??
    (row.serve === "glass"
      ? "By the glass"
      : row.color === "Sparkling"
        ? row.name.toLowerCase().includes("champagne") || (row.aliases ?? []).some((alias) => alias.includes("champagne"))
          ? "Champagne"
          : "Sparkling"
        : row.color === "White"
          ? "White bottles"
          : row.color === "Red"
            ? "Red bottles"
            : "Rosé bottles");
  return {
    id: row.id,
    name: row.name,
    hudName: row.hudName,
    course: "vini",
    group,
    price: row.price,
    aliases: row.aliases ?? [],
    allergens: [12],
    vegetarian: false,
    vegan: false,
    color: row.color,
    serve: row.serve,
    grapes: row.grapes,
  };
}

const GLASS: WineRow[] = [
  { id: "g-valdo", name: "Valdo Riserva del Fondatore", hudName: "Valdo Prosecco", color: "Sparkling", serve: "glass", price: "€15", grapes: "Glera", aliases: ["prosecco", "valdo", "valdo fondatore"] },
  { id: "g-tasca-rose", name: "Tasca d'Almerita Rosé Spumante", hudName: "Tasca Rosé Spumante", color: "Sparkling", serve: "glass", price: "€18", grapes: "Pinot Nero", aliases: ["tasca rose spumante", "spumante rose"] },
  { id: "g-feuillatte", name: "Nicolas Feuillatte Réserve Brut", hudName: "Feuillatte Brut", color: "Sparkling", serve: "glass", price: "€22", grapes: "Chardonnay", aliases: ["champagne", "feuillatte", "feuillettes", "nicolas feuillatte"] },
  { id: "g-ronco", name: "Ronco Calino Brut", hudName: "Ronco Calino Brut", color: "Sparkling", serve: "glass", price: "€18", grapes: "Chardonnay", aliases: ["franciacorta", "ronco calino"] },
  { id: "g-berlucchi", name: "Berlucchi Palazzo Lana", hudName: "Berlucchi Palazzo Lana", color: "Sparkling", serve: "glass", price: "€38", grapes: "Pinot Nero", aliases: ["berlucchi palazzo lana calice", "palazzo lana glass"] },
  { id: "g-lunae", name: "Lunae Etichetta Nera", hudName: "Lunae Vermentino", color: "White", serve: "glass", price: "€15", grapes: "Vermentino", aliases: ["lunae", "vermentino", "etichetta nera", "bosoni"] },
  { id: "g-soave", name: "Inama Soave Foscarino", hudName: "Soave Foscarino", color: "White", serve: "glass", price: "€15", grapes: "Garganega", aliases: ["soave", "foscarino", "inama soave"] },
  { id: "g-buon-senso", name: "Tasca Buon Senso", hudName: "Buon Senso", color: "White", serve: "glass", price: "€15", grapes: "Catarratto", aliases: ["buon senso", "catarratto"] },
  { id: "g-nozze", name: "Tasca Nozze d'Oro", hudName: "Nozze d'Oro", color: "White", serve: "glass", price: "€18", grapes: "Inzolia", aliases: ["nozze d oro", "nozze doro", "inzolia"] },
  { id: "g-carminium", name: "Inama Carminium", hudName: "Carminium", color: "Red", serve: "glass", price: "€16", grapes: "Carmenere", aliases: ["carminium", "carmenere"] },
  { id: "g-barolo", name: "Arnaldo Rivera Barolo 11 Comuni", hudName: "Barolo 11 Comuni", color: "Red", serve: "glass", price: "€18", grapes: "Nebbiolo", aliases: ["barolo", "barolo 11 comuni", "11 comuni"] },
  { id: "g-brunello", name: "Le Macioche Brunello", hudName: "Brunello Macioche", color: "Red", serve: "glass", price: "€38", grapes: "Sangiovese", aliases: ["brunello", "le macioche", "macioche"] },
  { id: "g-san-francesco", name: "Tasca Vigna San Francesco", hudName: "Vigna San Francesco", color: "Red", serve: "glass", price: "€25", grapes: "Cabernet Sauvignon", aliases: ["vigna san francesco", "san francesco cabernet"] },
  { id: "g-pianodario", name: "Tasca Contrada Pianodario", hudName: "Contrada Pianodario", color: "Red", serve: "glass", price: "€32", grapes: "Nerello Mascalese", aliases: ["pianodario", "nerello mascalese"] },
  { id: "g-calafuria", name: "Calafuria Tomaresca", hudName: "Calafuria", color: "Rosé", serve: "glass", price: "€15", grapes: "Negroamaro", aliases: ["calafuria", "tomaresca", "rose"] },
  { id: "g-cellini-white", name: "Bottega Cellini 0 White", hudName: "Cellini 0 White", color: "White", serve: "glass", price: "€15", aliases: ["cellini white", "cellini 0", "analcolico bianco"] },
  { id: "g-cellini-rose", name: "Bottega Cellini 0 Rosé", hudName: "Cellini 0 Rosé", color: "Rosé", serve: "glass", price: "€15", aliases: ["cellini rose", "cellini 0 rose"] },
  { id: "g-moscato", name: "Ca' Bianca Moscato d'Asti", hudName: "Moscato d'Asti", color: "Sparkling", serve: "glass", price: "€15", grapes: "Moscato", aliases: ["moscato", "moscato d asti", "ca bianca"] },
  { id: "g-morsi", name: "Florio Morsi di Luce", hudName: "Morsi di Luce", color: "White", serve: "glass", price: "€17", grapes: "Zibibbo", aliases: ["morsi di luce", "passito", "zibibbo"] },
];

const SPARKLING: WineRow[] = [
  { id: "b-satèn", name: "Bellavista Satèn", color: "Sparkling", serve: "bottle", price: "€110", grapes: "Chardonnay", aliases: ["bellavista saten", "saten"] },
  { id: "b-altemasi", name: "Altemasi Millesimato Brut", hudName: "Altemasi Brut", color: "Sparkling", serve: "bottle", price: "€60", grapes: "Chardonnay", aliases: ["altemasi", "millesimato"] },
  { id: "b-graal", name: "Altemasi Riserva Graal Brut", hudName: "Altemasi Graal", color: "Sparkling", serve: "bottle", price: "€120", grapes: "Chardonnay", aliases: ["graal", "altemasi graal"] },
  { id: "b-maximum", name: "Ferrari Maximum Brut", hudName: "Ferrari Maximum", color: "Sparkling", serve: "bottle", price: "€65", grapes: "Chardonnay", aliases: ["ferrari maximum", "maximum brut"] },
  { id: "b-perle", name: "Ferrari Perlé Brut", hudName: "Ferrari Perlé", color: "Sparkling", serve: "bottle", price: "€95", grapes: "Chardonnay", aliases: ["perle", "ferrari perle"] },
  { id: "b-lunelli", name: "Ferrari Riserva Lunelli", hudName: "Ferrari Lunelli", color: "Sparkling", serve: "bottle", price: "€165", grapes: "Chardonnay", aliases: ["lunelli", "ferrari lunelli"] },
  { id: "b-valdo", name: "Valdo Riserva del Fondatore", hudName: "Valdo Fondatore", color: "Sparkling", serve: "bottle", price: "€40", grapes: "Glera", aliases: ["valdo bottiglia", "prosecco bottiglia"] },
  { id: "b-alma", name: "Bellavista Alma Assemblage", hudName: "Bellavista Alma", color: "Sparkling", serve: "bottle", price: "€85", grapes: "Chardonnay", aliases: ["alma", "bellavista alma"] },
  { id: "b-61-brut", name: "Berlucchi '61 Extra Brut", hudName: "Berlucchi 61 Brut", color: "Sparkling", serve: "bottle", price: "€70", aliases: ["berlucchi 61", "61 extra brut"] },
  { id: "b-61-rose", name: "Berlucchi '61 Brut Rosé", hudName: "Berlucchi 61 Rosé", color: "Sparkling", serve: "bottle", price: "€75", aliases: ["berlucchi rose", "61 rose"] },
  { id: "b-palazzo", name: "Berlucchi Palazzo Lana", color: "Sparkling", serve: "bottle", price: "€180", grapes: "Chardonnay", aliases: ["palazzo lana", "berlucchi palazzo lana"] },
  { id: "b-bosco", name: "Ca' del Bosco Cuvée Prestige", hudName: "Ca' del Bosco Prestige", color: "Sparkling", serve: "bottle", price: "€90", aliases: ["ca del bosco", "cuvée prestige", "cuvee prestige"] },
  { id: "b-comari", name: "Uberti Comarì del Salem", hudName: "Comarì del Salem", color: "Sparkling", serve: "bottle", price: "€115", aliases: ["comari", "salem", "uberti comari"] },
  { id: "b-magnificentia", name: "Uberti Magnificentia Satèn", hudName: "Magnificentia Satèn", color: "Sparkling", serve: "bottle", price: "€120", aliases: ["magnificentia"] },
  { id: "b-ronco", name: "Ronco Calino Brut", color: "Sparkling", serve: "bottle", price: "€80", grapes: "Chardonnay", aliases: ["ronco calino bottiglia"] },
  { id: "b-tasca-rose", name: "Tasca d'Almerita Rosé", hudName: "Tasca Rosé", color: "Sparkling", serve: "bottle", price: "€75", grapes: "Pinot Nero", aliases: ["tasca rose", "tasca dalmerita rose"] },
  { id: "b-francesco", name: "Uberti Francesco I Brut", hudName: "Francesco I Brut", color: "Sparkling", serve: "bottle", price: "€70", aliases: ["francesco i", "uberti francesco"] },
  { id: "b-vezzola", name: "Costaripa Mattia Vezzola Brut", hudName: "Mattia Vezzola Brut", color: "Sparkling", serve: "bottle", price: "€60", aliases: ["mattia vezzola", "costaripa brut", "vezzola"] },
  { id: "b-vezzola-rose", name: "Costaripa Mattia Vezzola Rosé", hudName: "Vezzola Rosé", color: "Sparkling", serve: "bottle", price: "€70", aliases: ["vezzola rose", "costaripa rose"] },
  { id: "b-coupe", name: "Monterossa Coupé Pas Dosé", hudName: "Monterossa Coupé", color: "Sparkling", serve: "bottle", price: "€75", aliases: ["coupe", "pas dose", "monterossa"] },
  { id: "b-flamingo", name: "Monterossa Flamingo Rosé", hudName: "Flamingo Rosé", color: "Sparkling", serve: "bottle", price: "€80", aliases: ["flamingo", "monterossa flamingo"] },
];

const CHAMPAGNE: WineRow[] = [
  { id: "c-special", name: "Bollinger Special Cuvée", hudName: "Bollinger Special", color: "Sparkling", serve: "bottle", price: "€160", aliases: ["bollinger", "special cuvee", "champagne bollinger"], group: "Champagne" },
  { id: "c-grande", name: "Bollinger La Grande Année", hudName: "Grande Année", color: "Sparkling", serve: "bottle", price: "€390", aliases: ["grande annee", "la grande annee"], group: "Champagne" },
  { id: "c-grande-rose", name: "Bollinger La Grande Année Rosé", hudName: "Grande Année Rosé", color: "Sparkling", serve: "bottle", price: "€490", aliases: ["grande annee rose"], group: "Champagne" },
  { id: "c-deutz", name: "Deutz Classic Brut", hudName: "Deutz Classic", color: "Sparkling", serve: "bottle", price: "€150", aliases: ["deutz"], group: "Champagne" },
  { id: "c-dom", name: "Dom Pérignon", hudName: "Dom Pérignon", color: "Sparkling", serve: "bottle", price: "€360", aliases: ["dom perignon", "dom pérignon", "perignon"], group: "Champagne" },
  { id: "c-krug", name: "Krug 170ème", hudName: "Krug", color: "Sparkling", serve: "bottle", price: "€500", aliases: ["krug"], group: "Champagne" },
  { id: "c-laurent", name: "Laurent-Perrier La Cuvée", hudName: "Laurent-Perrier", color: "Sparkling", serve: "bottle", price: "€120", aliases: ["laurent perrier", "laurent-perrier"], group: "Champagne" },
  { id: "c-collection", name: "Louis Roederer Collection", hudName: "Roederer Collection", color: "Sparkling", serve: "bottle", price: "€155", aliases: ["roederer", "louis roederer", "roedrer"], group: "Champagne" },
  { id: "c-cristal", name: "Louis Roederer Cristal", hudName: "Cristal", color: "Sparkling", serve: "bottle", price: "€690", aliases: ["cristal", "crystal"], group: "Champagne" },
  { id: "c-feuillatte", name: "Nicolas Feuillatte Réserve Brut", hudName: "Feuillatte Réserve", color: "Sparkling", serve: "bottle", price: "€90", aliases: ["feuillatte bottiglia"], group: "Champagne" },
  { id: "c-pol", name: "Pol Roger Réserve", hudName: "Pol Roger", color: "Sparkling", serve: "bottle", price: "€160", aliases: ["pol roger"], group: "Champagne" },
  { id: "c-winston", name: "Pol Roger Sir Winston Churchill", hudName: "Winston Churchill", color: "Sparkling", serve: "bottle", price: "€700", aliases: ["winston churchill", "sir winston"], group: "Champagne" },
  { id: "c-ruinart-bdb", name: "Ruinart Blanc de Blancs", hudName: "Ruinart Blanc de Blancs", color: "Sparkling", serve: "bottle", price: "€200", aliases: ["ruinart", "blanc de blancs"], group: "Champagne" },
  { id: "c-ruinart-rose", name: "Ruinart Rosé", color: "Sparkling", serve: "bottle", price: "€220", aliases: ["ruinart rose"], group: "Champagne" },
  { id: "c-veuve", name: "Veuve Clicquot Saint-Petersbourg", hudName: "Veuve Clicquot", color: "Sparkling", serve: "bottle", price: "€140", aliases: ["veuve", "veuve clicquot", "clicquot"], group: "Champagne" },
  { id: "c-veuve-rose", name: "Veuve Clicquot Rosé", hudName: "Veuve Rosé", color: "Sparkling", serve: "bottle", price: "€175", aliases: ["veuve rose", "clicquot rose"], group: "Champagne" },
];

const WHITE: WineRow[] = [
  { id: "w-novacella", name: "Abbazia di Novacella Gewürztraminer", hudName: "Novacella Gewürztraminer", color: "White", serve: "bottle", price: "€45", grapes: "Gewürztraminer", aliases: ["gewurztraminer", "novacella"] },
  { id: "w-lageder", name: "Alois Lageder Chardonnay", hudName: "Lageder Chardonnay", color: "White", serve: "bottle", price: "€140", grapes: "Chardonnay", aliases: ["lageder"] },
  { id: "w-walch", name: "Elena Walch Beyond the Clouds", hudName: "Beyond the Clouds", color: "White", serve: "bottle", price: "€160", grapes: "Chardonnay", aliases: ["beyond the clouds", "elena walch"] },
  { id: "w-barthenau-bianco", name: "Hofstätter Pinot Bianco Barthenau", hudName: "Pinot Bianco Barthenau", color: "White", serve: "bottle", price: "€95", grapes: "Pinot Bianco", aliases: ["pinot bianco", "barthenau bianco"] },
  { id: "w-vette", name: "San Leonardo Vette", hudName: "Vette Sauvignon", color: "White", serve: "bottle", price: "€50", grapes: "Sauvignon Blanc", aliases: ["vette"] },
  { id: "w-picol", name: "Lis Neris Picol", hudName: "Picol", color: "White", serve: "bottle", price: "€65", grapes: "Sauvignon Blanc", aliases: ["picol", "lis neris picol"] },
  { id: "w-jurosa", name: "Lis Neris Jurosa", hudName: "Jurosa", color: "White", serve: "bottle", price: "€70", grapes: "Chardonnay", aliases: ["jurosa"] },
  { id: "w-lis-grigio", name: "Lis Neris Pinot Grigio", hudName: "Lis Neris Pinot Grigio", color: "White", serve: "bottle", price: "€60", grapes: "Pinot Grigio", aliases: ["lis neris pinot grigio"] },
  { id: "w-mongris", name: "Marco Felluga Mongris", hudName: "Mongris", color: "White", serve: "bottle", price: "€45", grapes: "Pinot Grigio", aliases: ["mongris", "pinot grigio"] },
  { id: "w-sandis", name: "Marco Felluga Sandis", hudName: "Sandis", color: "White", serve: "bottle", price: "€45", grapes: "Sauvignon Blanc", aliases: ["sandis"] },
  { id: "w-vinnae", name: "Jermann Vinnae", hudName: "Vinnae", color: "White", serve: "bottle", price: "€60", grapes: "Ribolla Gialla", aliases: ["vinnae", "ribolla", "ribolla gialla"] },
  { id: "w-tunina", name: "Jermann Vintage Tunina", hudName: "Vintage Tunina", color: "White", serve: "bottle", price: "€115", aliases: ["tunina", "vintage tunina"] },
  { id: "w-cime", name: "Venica Ronco delle Cime", hudName: "Ronco delle Cime", color: "White", serve: "bottle", price: "€75", grapes: "Friulano", aliases: ["ronco delle cime", "friulano"] },
  { id: "w-mele", name: "Venica Ronco delle Mele", hudName: "Ronco delle Mele", color: "White", serve: "bottle", price: "€110", grapes: "Sauvignon Blanc", aliases: ["ronco delle mele"] },
  { id: "w-cumeris", name: "Vie di Romans Dis Cumieris", hudName: "Dis Cumieris", color: "White", serve: "bottle", price: "€70", grapes: "Malvasia", aliases: ["dis cumieris", "cumeris", "malvasia"] },
  { id: "w-dessimis", name: "Vie di Romans Dessimis", hudName: "Dessimis", color: "White", serve: "bottle", price: "€75", grapes: "Pinot Grigio", aliases: ["dessimis"] },
  { id: "w-flor", name: "Vie di Romans Flor de Uis", hudName: "Flor de Uis", color: "White", serve: "bottle", price: "€75", aliases: ["flor de uis"] },
  { id: "w-piodilei", name: "Pio Cesare Piodilei", hudName: "Piodilei", color: "White", serve: "bottle", price: "€95", grapes: "Chardonnay", aliases: ["piodilei"] },
  { id: "w-solis", name: "Montemagno Solis Vis", hudName: "Solis Vis", color: "White", serve: "bottle", price: "€65", grapes: "Timorasso", aliases: ["solis vis", "timorasso"] },
  { id: "w-foscarino", name: "Inama Soave Foscarino", hudName: "Soave Foscarino", color: "White", serve: "bottle", price: "€70", grapes: "Garganega", aliases: ["soave bottiglia", "foscarino bottiglia"] },
  { id: "w-vulcaia", name: "Inama Sauvignon Vulcaia", hudName: "Vulcaia", color: "White", serve: "bottle", price: "€50", grapes: "Sauvignon Blanc", aliases: ["vulcaia", "sauvignon"] },
  { id: "w-lunae", name: "Lunae Etichetta Nera", hudName: "Lunae Etichetta Nera", color: "White", serve: "bottle", price: "€70", grapes: "Vermentino", aliases: ["lunae bottiglia", "vermentino bottiglia"] },
  { id: "w-cervaro", name: "Cervaro della Sala", color: "White", serve: "bottle", price: "€150", grapes: "Chardonnay", aliases: ["cervaro", "castello della sala"] },
  { id: "w-marina-treb", name: "Masciarelli Marina Cvetic Trebbiano", hudName: "Marina Cvetic Trebbiano", color: "White", serve: "bottle", price: "€100", grapes: "Trebbiano", aliases: ["trebbiano marina", "marina cvetic trebbiano"] },
  { id: "w-testarossa-b", name: "Pasetti Testarossa Trebbiano", hudName: "Testarossa Trebbiano", color: "White", serve: "bottle", price: "€70", grapes: "Trebbiano", aliases: ["testarossa trebbiano", "trebbiano"] },
  { id: "w-falanghina", name: "Janare Senete Falanghina", hudName: "Falanghina Janare", color: "White", serve: "bottle", price: "€40", grapes: "Falanghina", aliases: ["falanghina", "janare"] },
  { id: "w-greco", name: "Janare Senete Greco", hudName: "Greco Janare", color: "White", serve: "bottle", price: "€45", grapes: "Greco", aliases: ["greco", "greco di tufo"] },
  { id: "w-jale", name: "Cusumano Jalè", hudName: "Jalè", color: "White", serve: "bottle", price: "€70", grapes: "Chardonnay", aliases: ["jale"] },
  { id: "w-cometa", name: "Planeta Cometa", hudName: "Cometa", color: "White", serve: "bottle", price: "€65", grapes: "Fiano", aliases: ["cometa", "fiano"] },
  { id: "w-planeta-chard", name: "Planeta Chardonnay", color: "White", serve: "bottle", price: "€70", grapes: "Chardonnay", aliases: ["planeta chardonnay", "chardonnay"] },
  { id: "w-planeta-riesling", name: "Planeta Riesling", color: "White", serve: "bottle", price: "€120", grapes: "Riesling", aliases: ["planeta riesling"] },
  { id: "w-chiaranda", name: "Donnafugata Chiarandà", hudName: "Chiarandà", color: "White", serve: "bottle", price: "€100", grapes: "Chardonnay", aliases: ["chiaranda"] },
  { id: "w-gabri", name: "Donnafugata Vigna di Gabri", hudName: "Vigna di Gabri", color: "White", serve: "bottle", price: "€70", grapes: "Chardonnay", aliases: ["vigna di gabri", "gabri"] },
  { id: "w-passo", name: "Franchetti Passo Bianco", hudName: "Passo Bianco", color: "White", serve: "bottle", price: "€85", grapes: "Chardonnay", aliases: ["passo bianco"] },
  { id: "w-mozia", name: "Tasca Mozia", hudName: "Mozia", color: "White", serve: "bottle", price: "€80", grapes: "Grillo", aliases: ["mozia", "mozzia", "grillo"] },
  { id: "w-buon-senso", name: "Tasca Buon Senso", color: "White", serve: "bottle", price: "€65", grapes: "Catarratto", aliases: ["buon senso bottiglia"] },
  { id: "w-nozze", name: "Tasca Nozze d'Oro", color: "White", serve: "bottle", price: "€85", aliases: ["nozze d oro bottiglia"] },
  { id: "w-san-francesco", name: "Tasca Vigna San Francesco Chardonnay", hudName: "San Francesco Chardonnay", color: "White", serve: "bottle", price: "€135", grapes: "Chardonnay", aliases: ["san francesco chardonnay"] },
  { id: "w-ceragia", name: "Tasca C'eragià", hudName: "C'eragià", color: "White", serve: "bottle", price: "€95", grapes: "Chardonnay", aliases: ["ceragia", "c eragia"] },
  { id: "w-mareneve", name: "Federico Graziani Mareneve", hudName: "Mareneve", color: "White", serve: "bottle", price: "€190", grapes: "Chardonnay", aliases: ["mareneve"] },
  { id: "w-verde", name: "De Bartoli Vigna Verde", hudName: "Vigna Verde", color: "White", serve: "bottle", price: "€55", grapes: "Chardonnay", aliases: ["vigna verde", "de bartoli"] },
  { id: "w-zisola", name: "Zisola Contrada Zisola Catarratto", hudName: "Contrada Zisola", color: "White", serve: "bottle", price: "€95", grapes: "Catarratto", aliases: ["zisola", "contrada zisola"] },
  { id: "w-argiolas", name: "Argiolas Is Argiolas", hudName: "Is Argiolas", color: "White", serve: "bottle", price: "€55", grapes: "Vermentino", aliases: ["is argiolas"] },
  { id: "w-capichera", name: "Capichera", color: "White", serve: "bottle", price: "€90", grapes: "Vermentino", aliases: ["capichera"] },
  { id: "w-capichera-tardiva", name: "Capichera Vendemmia Tardiva", hudName: "Capichera Tardiva", color: "White", serve: "bottle", price: "€140", grapes: "Vermentino", aliases: ["vendemmia tardiva", "capichera tardiva"] },
  { id: "w-leflaive", name: "Leflaive Chardonnay", color: "White", serve: "bottle", price: "€—", grapes: "Chardonnay", aliases: ["leflaive", "le flaive"] },
  { id: "w-baron-l", name: "Baron de L", color: "White", serve: "bottle", price: "€220", grapes: "Sauvignon Blanc", aliases: ["baron de l", "ladoucette baron"] },
  { id: "w-pouilly", name: "Pouilly-Fumé Baron de Ladoucette", hudName: "Pouilly-Fumé", color: "White", serve: "bottle", price: "€95", grapes: "Sauvignon Blanc", aliases: ["pouilly fume", "pouilly-fume"] },
  { id: "w-sancerre", name: "Comte Lafond Sancerre", hudName: "Sancerre", color: "White", serve: "bottle", price: "€90", grapes: "Sauvignon Blanc", aliases: ["sancerre", "comte lafond"] },
  { id: "w-chablis", name: "Laroche Chablis Vaillons", hudName: "Chablis Vaillons", color: "White", serve: "bottle", price: "€120", grapes: "Chardonnay", aliases: ["chablis", "vaillons"] },
  { id: "w-brundertal", name: "Neumeyer Riesling Brundertal", hudName: "Riesling Brundertal", color: "White", serve: "bottle", price: "€110", grapes: "Riesling", aliases: ["brundertal", "riesling grand cru"] },
  { id: "w-fischer-gew", name: "Dr. Fischer Gewürztraminer", hudName: "Fischer Gewürztraminer", color: "White", serve: "bottle", price: "€55", grapes: "Gewürztraminer", aliases: ["fischer gewurztraminer"] },
  { id: "w-fischer-riesling", name: "Dr. Fischer Riesling Mosel", hudName: "Riesling Mosel", color: "White", serve: "bottle", price: "€60", grapes: "Riesling", aliases: ["riesling", "riesling mosel", "mosel"] },
];

const ROSE: WineRow[] = [
  { id: "r-minuty", name: "Château Minuty Rosé Prestige", hudName: "Minuty Rosé", color: "Rosé", serve: "bottle", price: "€70", aliases: ["minuty", "chateau minuty"] },
  { id: "r-ott", name: "Domaines Ott Château Romassan", hudName: "Ott Romassan", color: "Rosé", serve: "bottle", price: "€100", aliases: ["ott", "romassan", "domaines ott"] },
  { id: "r-scalabrone", name: "Antinori Scalabrone", hudName: "Scalabrone", color: "Rosé", serve: "bottle", price: "€45", aliases: ["scalabrone"] },
  { id: "r-calafuria", name: "Calafuria Tomaresca", hudName: "Calafuria", color: "Rosé", serve: "bottle", price: "€60", aliases: ["calafuria bottiglia"] },
  { id: "r-rosamara", name: "Costaripa Rosamara", hudName: "Rosamara", color: "Rosé", serve: "bottle", price: "€45", aliases: ["rosamara", "chiaretto"] },
];

const RED: WineRow[] = [
  { id: "d-mazon", name: "Hofstätter Riserva Mazon", hudName: "Mazon", color: "Red", serve: "bottle", price: "€90", grapes: "Pinot Nero", aliases: ["mazon", "pinot nero"] },
  { id: "d-santurbano", name: "Hofstätter Barthenau Sant'Urbano", hudName: "Sant'Urbano", color: "Red", serve: "bottle", price: "€160", grapes: "Pinot Nero", aliases: ["sant urbano", "barthenau"] },
  { id: "d-monpissano", name: "Cascina Chicco Monpissano", hudName: "Monpissano", color: "Red", serve: "bottle", price: "€45", grapes: "Nebbiolo", aliases: ["monpissano"] },
  { id: "d-castelletto", name: "Cascina Chicco Barolo Castelletto", hudName: "Barolo Castelletto", color: "Red", serve: "bottle", price: "€65", grapes: "Nebbiolo", aliases: ["castelletto", "barolo castelletto"] },
  { id: "d-ginestra", name: "Cascina Chicco Barolo Ginestra", hudName: "Barolo Ginestra", color: "Red", serve: "bottle", price: "€120", grapes: "Nebbiolo", aliases: ["ginestra"] },
  { id: "d-barbaresco-gaja", name: "Gaja Barbaresco", color: "Red", serve: "bottle", price: "€450", grapes: "Nebbiolo", aliases: ["gaja", "barbaresco"] },
  { id: "d-dagromis", name: "Gaja Dagromis Barolo", hudName: "Dagromis", color: "Red", serve: "bottle", price: "€220", grapes: "Nebbiolo", aliases: ["dagromis", "dragomis"] },
  { id: "d-moresco", name: "Gaja Sito Moresco", hudName: "Sito Moresco", color: "Red", serve: "bottle", price: "€180", aliases: ["sito moresco", "moresco"] },
  { id: "d-barbera", name: "La Spinetta Barbera d'Asti", hudName: "Barbera d'Asti", color: "Red", serve: "bottle", price: "€55", grapes: "Barbera", aliases: ["barbera", "barbera d asti"] },
  { id: "d-san-leonardo", name: "San Leonardo", color: "Red", serve: "bottle", price: "€180", aliases: ["san leonardo"] },
  { id: "d-terre", name: "San Leonardo Terre", hudName: "Terre", color: "Red", serve: "bottle", price: "€55", aliases: ["terre san leonardo"] },
  { id: "d-bordini", name: "La Spinetta Barbaresco Bordini", hudName: "Barbaresco Bordini", color: "Red", serve: "bottle", price: "€125", aliases: ["bordini", "barbaresco bordini"] },
  { id: "d-rivera", name: "Arnaldo Rivera Barolo 11 Comuni", hudName: "Barolo Rivera", color: "Red", serve: "bottle", price: "€85", grapes: "Nebbiolo", aliases: ["barolo rivera", "arnaldo rivera"] },
  { id: "d-massolino", name: "Massolino Barolo", color: "Red", serve: "bottle", price: "€80", grapes: "Nebbiolo", aliases: ["massolino"] },
  { id: "d-pio-barbaresco", name: "Pio Cesare Barbaresco", color: "Red", serve: "bottle", price: "€150", grapes: "Nebbiolo", aliases: ["pio cesare barbaresco"] },
  { id: "d-pio-barolo", name: "Pio Cesare Barolo", color: "Red", serve: "bottle", price: "€165", grapes: "Nebbiolo", aliases: ["pio cesare barolo", "pio cesare"] },
  { id: "d-invictus", name: "Montemagno Invictus", hudName: "Invictus", color: "Red", serve: "bottle", price: "€50", grapes: "Ruchè", aliases: ["invictus", "ruche"] },
  { id: "d-sassella", name: "Nino Negri Sassella", hudName: "Sassella", color: "Red", serve: "bottle", price: "€55", grapes: "Chiavennasca", aliases: ["sassella"] },
  { id: "d-sfursat", name: "Nino Negri Sfursat", hudName: "Sfursat", color: "Red", serve: "bottle", price: "€80", aliases: ["sfursat"] },
  { id: "d-grola", name: "Allegrini La Grola", hudName: "La Grola", color: "Red", serve: "bottle", price: "€60", aliases: ["la grola", "grola"] },
  { id: "d-amarone-allegrini", name: "Allegrini Amarone", color: "Red", serve: "bottle", price: "€160", aliases: ["amarone allegrini"] },
  { id: "d-langhe", name: "La Spinetta Langhe Nebbiolo", hudName: "Langhe Nebbiolo", color: "Red", serve: "bottle", price: "€65", grapes: "Nebbiolo", aliases: ["langhe nebbiolo", "nebbiolo"] },
  { id: "d-valpolicella", name: "Allegrini Valpolicella Classico", hudName: "Valpolicella Allegrini", color: "Red", serve: "bottle", price: "€45", aliases: ["valpolicella"] },
  { id: "d-bertani", name: "Bertani Amarone Classico", hudName: "Bertani Amarone", color: "Red", serve: "bottle", price: "€250", aliases: ["bertani", "amarone classico"] },
  { id: "d-carminium", name: "Inama Carminium", color: "Red", serve: "bottle", price: "€75", grapes: "Carmenere", aliases: ["carminium bottiglia"] },
  { id: "d-carmenere-piu", name: "Inama Carmenere Più", hudName: "Carmenere Più", color: "Red", serve: "bottle", price: "€45", aliases: ["carmenere piu"] },
  { id: "d-bradisismo", name: "Inama Bradisismo", hudName: "Bradisismo", color: "Red", serve: "bottle", price: "€95", aliases: ["bradisismo"] },
  { id: "d-domini-amarone", name: "Domini Veneti Amarone", color: "Red", serve: "bottle", price: "€85", aliases: ["domini veneti amarone", "amarone"] },
  { id: "d-appassimento", name: "Domini Veneti Appassimento", hudName: "Appassimento Negrar", color: "Red", serve: "bottle", price: "€40", aliases: ["appassimento", "negrar"] },
  { id: "d-costasera", name: "Masi Costasera Amarone", hudName: "Costasera", color: "Red", serve: "bottle", price: "€110", aliases: ["costasera", "masi"] },
  { id: "d-ripassa", name: "Zenato Ripassa", hudName: "Ripassa", color: "Red", serve: "bottle", price: "€70", aliases: ["ripassa", "zenato"] },
  { id: "d-montiano", name: "Cotarella Montiano", hudName: "Montiano", color: "Red", serve: "bottle", price: "€145", grapes: "Merlot", aliases: ["montiano"] },
  { id: "d-peppoli", name: "Antinori Peppoli", hudName: "Peppoli", color: "Red", serve: "bottle", price: "€45", aliases: ["peppoli", "chianti"] },
  { id: "d-pian", name: "Antinori Pian delle Vigne", hudName: "Pian delle Vigne", color: "Red", serve: "bottle", price: "€75", grapes: "Sangiovese", aliases: ["pian delle vigne"] },
  { id: "d-macioche", name: "Le Macioche Brunello", hudName: "Brunello Macioche", color: "Red", serve: "bottle", price: "€180", grapes: "Sangiovese", aliases: ["brunello bottiglia", "macioche bottiglia"] },
  { id: "d-lupo", name: "L'Impostino Lupo Bianco", hudName: "Lupo Bianco", color: "Red", serve: "bottle", price: "€145", aliases: ["lupo bianco"] },
  { id: "d-5050", name: "Avignonesi 50&50", hudName: "50&50", color: "Red", serve: "bottle", price: "€300", aliases: ["50&50", "50 50", "avignonesi"] },
  { id: "d-banfi", name: "Banfi Brunello", color: "Red", serve: "bottle", price: "€85", grapes: "Sangiovese", aliases: ["banfi"] },
  { id: "d-mura", name: "Banfi Poggio alle Mura", hudName: "Poggio alle Mura", color: "Red", serve: "bottle", price: "€130", aliases: ["poggio alle mura"] },
  { id: "d-biondi", name: "Biondi Santi Brunello", hudName: "Biondi Santi", color: "Red", serve: "bottle", price: "€450", grapes: "Sangiovese", aliases: ["biondi santi"] },
  { id: "d-castellare", name: "Castellare Chianti Classico Riserva", hudName: "Castellare Riserva", color: "Red", serve: "bottle", price: "€65", aliases: ["castellare", "chianti classico"] },
  { id: "d-guado", name: "Antinori Guado al Tasso", hudName: "Guado al Tasso", color: "Red", serve: "bottle", price: "€270", aliases: ["guado al tasso", "guado"] },
  { id: "d-solaia", name: "Antinori Solaia", hudName: "Solaia", color: "Red", serve: "bottle", price: "€650", aliases: ["solaia"] },
  { id: "d-tignanello", name: "Antinori Tignanello", hudName: "Tignanello", color: "Red", serve: "bottle", price: "€250", aliases: ["tignanello"] },
  { id: "d-sodi", name: "Castellare Sodi di San Niccolò", hudName: "Sodi di San Niccolò", color: "Red", serve: "bottle", price: "€250", aliases: ["sodi", "san niccolo"] },
  { id: "d-orc-brunello", name: "Col d'Orcia Brunello", color: "Red", serve: "bottle", price: "€85", grapes: "Sangiovese", aliases: ["col d orcia brunello"] },
  { id: "d-caprai", name: "Caprai 25 Anni", hudName: "Caprai 25 Anni", color: "Red", serve: "bottle", price: "€135", grapes: "Sagrantino", aliases: ["sagrantino", "25 anni", "caprai"] },
  { id: "d-montepulciano", name: "Masciarelli Marina Cvetic Montepulciano", hudName: "Marina Cvetic", color: "Red", serve: "bottle", price: "€75", grapes: "Montepulciano", aliases: ["montepulciano", "marina cvetic"] },
  { id: "d-testarossa", name: "Pasetti Testarossa", hudName: "Testarossa", color: "Red", serve: "bottle", price: "€60", grapes: "Montepulciano", aliases: ["testarossa"] },
  { id: "d-picus", name: "Capecci Picus", hudName: "Picus", color: "Red", serve: "bottle", price: "€40", aliases: ["picus", "rosso piceno"] },
  { id: "d-taurasi", name: "Feudi Taurasi", hudName: "Taurasi", color: "Red", serve: "bottle", price: "€60", grapes: "Aglianico", aliases: ["taurasi", "aglianico"] },
  { id: "d-assaje", name: "Capichera Assajé", hudName: "Assajé", color: "Red", serve: "bottle", price: "€95", grapes: "Carignano", aliases: ["assaje", "carignano"] },
  { id: "d-turriga", name: "Argiolas Turriga", hudName: "Turriga", color: "Red", serve: "bottle", price: "€210", aliases: ["turriga"] },
  { id: "d-rosso-montalcino", name: "Col d'Orcia Rosso di Montalcino", hudName: "Rosso di Montalcino", color: "Red", serve: "bottle", price: "€55", grapes: "Sangiovese", aliases: ["rosso di montalcino"] },
  { id: "d-ornellaia", name: "Ornellaia", color: "Red", serve: "bottle", price: "€450", aliases: ["ornellaia"] },
  { id: "d-cecilia", name: "Planeta Santa Cecilia", hudName: "Santa Cecilia", color: "Red", serve: "bottle", price: "€85", grapes: "Nero d'Avola", aliases: ["santa cecilia", "nero d avola"] },
  { id: "d-maroccoli", name: "Planeta Maroccoli", hudName: "Maroccoli", color: "Red", serve: "bottle", price: "€55", grapes: "Syrah", aliases: ["maroccoli", "maraccoli", "syrah"] },
  { id: "d-sagana", name: "Cusumano Sàgana", hudName: "Sàgana", color: "Red", serve: "bottle", price: "€75", grapes: "Nero d'Avola", aliases: ["sagana"] },
  { id: "d-mille", name: "Donnafugata Mille e una Notte", hudName: "Mille e una Notte", color: "Red", serve: "bottle", price: "€190", aliases: ["mille e una notte", "1000 e una notte"] },
  { id: "d-contrada-s", name: "Franchetti Contrada S", hudName: "Contrada S", color: "Red", serve: "bottle", price: "€160", aliases: ["contrada s"] },
  { id: "d-contrada-r", name: "Franchetti Contrada R", hudName: "Contrada R", color: "Red", serve: "bottle", price: "€165", aliases: ["contrada r"] },
  { id: "d-conte", name: "Tasca Rosso del Conte", hudName: "Rosso del Conte", color: "Red", serve: "bottle", price: "€165", aliases: ["rosso del conte"] },
  { id: "d-monaca", name: "Tasca Syrah della Monaca", hudName: "Syrah della Monaca", color: "Red", serve: "bottle", price: "€80", aliases: ["syrah della monaca"] },
  { id: "d-cygnus", name: "Tasca Cygnus", hudName: "Cygnus", color: "Red", serve: "bottle", price: "€70", aliases: ["cygnus"] },
  { id: "d-san-francesco", name: "Tasca Vigna San Francesco Cabernet", hudName: "San Francesco Cabernet", color: "Red", serve: "bottle", price: "€150", aliases: ["san francesco cabernet"] },
  { id: "d-pianodario", name: "Tasca Contrada Pianodario", hudName: "Pianodario", color: "Red", serve: "bottle", price: "€150", aliases: ["pianodario bottiglia"] },
  { id: "d-mezzo", name: "Graziani Rosso di Mezzo", hudName: "Rosso di Mezzo", color: "Red", serve: "bottle", price: "€160", aliases: ["rosso di mezzo"] },
  { id: "d-noa", name: "Cusumano Nòa", hudName: "Nòa", color: "Red", serve: "bottle", price: "€85", aliases: ["noa", "nòa"] },
];

const SWEET: WineRow[] = [
  { id: "s-moscato", name: "Ca' Bianca Moscato d'Asti", hudName: "Moscato d'Asti", color: "Sparkling", serve: "bottle", price: "€45", grapes: "Moscato", aliases: ["moscato bottiglia"], group: "Sweet & no-alcohol" },
  { id: "s-moscadello", name: "Col d'Orcia Moscadello", hudName: "Moscadello", color: "White", serve: "bottle", price: "€75", grapes: "Moscato", aliases: ["moscadello"], group: "Sweet & no-alcohol" },
  { id: "s-benrye", name: "Donnafugata Ben Ryé", hudName: "Ben Ryé", color: "White", serve: "bottle", price: "€85", grapes: "Zibibbo", aliases: ["ben rye", "ben ryé"], group: "Sweet & no-alcohol" },
  { id: "s-morsi", name: "Florio Morsi di Luce", hudName: "Morsi di Luce", color: "White", serve: "bottle", price: "€60", aliases: ["morsi di luce bottiglia"], group: "Sweet & no-alcohol" },
  { id: "s-cellini-w", name: "Bottega Cellini 0 White", hudName: "Cellini 0 White", color: "White", serve: "bottle", price: "€35", aliases: ["cellini white bottiglia"], group: "Sweet & no-alcohol" },
  { id: "s-cellini-r", name: "Bottega Cellini 0 Rosé", hudName: "Cellini 0 Rosé", color: "Rosé", serve: "bottle", price: "€35", aliases: ["cellini rose bottiglia"], group: "Sweet & no-alcohol" },
  { id: "s-steinbock", name: "Steinbock Sparkling Riesling", hudName: "Steinbock Riesling", color: "Sparkling", serve: "bottle", price: "€40", aliases: ["steinbock"], group: "Sweet & no-alcohol" },
];

export const WINE_ITEMS: CatalogItem[] = [...GLASS, ...SPARKLING, ...CHAMPAGNE, ...WHITE, ...ROSE, ...RED, ...SWEET].map(wine);

export const GLASS_WINE_COUNT = GLASS.length;
