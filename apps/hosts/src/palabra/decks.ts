// Palabra seed content (SPEC §3.2). Authored for MOD; Spanish ↔ English.
export type Card = { id: string; deckId: string; front_es: string; back_en: string };
export type Deck = { id: string; title: string; cards: Card[] };

const mk = (deckId: string, rows: [string, string][]): Card[] =>
  rows.map(([es, en], i) => ({ id: `${deckId}-${i + 1}`, deckId, front_es: es, back_en: en }));

export const DECKS: Deck[] = [
  {
    id: "comida",
    title: "Comida",
    cards: mk("comida", [
      ["la manzana", "the apple"], ["el pan", "the bread"], ["el queso", "the cheese"], ["la leche", "the milk"],
      ["el agua", "the water"], ["el café", "the coffee"], ["la naranja", "the orange"], ["el arroz", "the rice"],
      ["la sopa", "the soup"], ["el pollo", "the chicken"], ["la cebolla", "the onion"], ["el ajo", "the garlic"],
      ["la fresa", "the strawberry"], ["el huevo", "the egg"], ["la mantequilla", "the butter"], ["el tomate", "the tomato"],
    ]),
  },
  {
    id: "viaje",
    title: "Viaje",
    cards: mk("viaje", [
      ["el tren", "the train"], ["la estación", "the station"], ["el billete", "the ticket"], ["el aeropuerto", "the airport"],
      ["la maleta", "the suitcase"], ["la playa", "the beach"], ["el mapa", "the map"], ["la calle", "the street"],
      ["el hotel", "the hotel"], ["la llave", "the key"], ["el norte", "the north"], ["la nieve", "the snow"],
    ]),
  },
  {
    id: "frases",
    title: "Frases",
    cards: mk("frases", [
      ["buenos días", "good morning"], ["¿cómo estás?", "how are you?"], ["muchas gracias", "thank you very much"],
      ["por favor", "please"], ["lo siento", "I'm sorry"], ["hasta luego", "see you later"],
      ["me llamo Leo", "my name is Leo"], ["no entiendo", "I don't understand"],
    ]),
  },
];
