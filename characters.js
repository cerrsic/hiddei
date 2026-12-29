// Character roster for hiddei: exactly 15 girls and 15 boys.
// Palettes and looks are plain data so the server, the client and the tests share them.

export const HAIR_COLORS = [
  { id: 'ink', name: 'Ink', color: '#2b2440', cost: 0 },
  { id: 'chestnut', name: 'Chestnut', color: '#7b3f24', cost: 0 },
  { id: 'sun', name: 'Sun', color: '#f2c14e', cost: 12 },
  { id: 'rose', name: 'Rose', color: '#e86a92', cost: 12 },
  { id: 'mint', name: 'Mint', color: '#5ce1b9', cost: 18 },
  { id: 'violet', name: 'Violet', color: '#8a63f5', cost: 18 }
];

export const OUTFIT_COLORS = [
  { id: 'midnight', name: 'Midnight', color: '#27304d', cost: 0 },
  { id: 'coral', name: 'Coral', color: '#ff6b5e', cost: 0 },
  { id: 'teal', name: 'Teal', color: '#1f9e9e', cost: 12 },
  { id: 'lime', name: 'Lime', color: '#9bd65c', cost: 12 },
  { id: 'gold', name: 'Gold', color: '#f5b63d', cost: 18 },
  { id: 'plum', name: 'Plum', color: '#84427c', cost: 18 }
];

export const SKIN_TONES = [
  { id: 'porcelain', name: 'Porcelain', color: '#f7dcce', cost: 0 },
  { id: 'sand', name: 'Sand', color: '#e7b98f', cost: 0 },
  { id: 'honey', name: 'Honey', color: '#c88a5a', cost: 10 },
  { id: 'cocoa', name: 'Cocoa', color: '#8a5a3c', cost: 10 },
  { id: 'umber', name: 'Umber', color: '#5c3a26', cost: 10 }
];

const ACCENTS = ['#ffd166', '#7be0ad', '#ff8fab', '#7cc6fe', '#ffb26b', '#c4a2ff'];

function make(id, name, gender, hairStyle, outfitStyle, look) {
  return {
    id,
    name,
    gender,
    hairStyle,
    outfitStyle,
    skin: look.skin,
    hair: look.hair,
    outfit: look.outfit,
    accent: look.accent || ACCENTS[0]
  };
}

export const GIRLS = [
  make('girl-ama', 'Ama', 'girl', 'bob', 'dress', { skin: 'cocoa', hair: 'ink', outfit: 'coral', accent: '#ffd166' }),
  make('girl-zuri', 'Zuri', 'girl', 'braids', 'tunic', { skin: 'umber', hair: 'ink', outfit: 'teal', accent: '#ff8fab' }),
  make('girl-nia', 'Nia', 'girl', 'long', 'skirt', { skin: 'honey', hair: 'chestnut', outfit: 'midnight', accent: '#7be0ad' }),
  make('girl-leila', 'Leila', 'girl', 'ponytail', 'dress', { skin: 'sand', hair: 'ink', outfit: 'coral', accent: '#7cc6fe' }),
  make('girl-sofia', 'Sofia', 'girl', 'waves', 'jumpsuit', { skin: 'porcelain', hair: 'chestnut', outfit: 'midnight', accent: '#c4a2ff' }),
  make('girl-yuki', 'Yuki', 'girl', 'bob', 'jumpsuit', { skin: 'porcelain', hair: 'ink', outfit: 'teal', accent: '#ffd166' }),
  make('girl-priya', 'Priya', 'girl', 'braids', 'dress', { skin: 'honey', hair: 'ink', outfit: 'coral', accent: '#f2c14e' }),
  make('girl-ines', 'Ines', 'girl', 'ponytail', 'skirt', { skin: 'sand', hair: 'chestnut', outfit: 'coral', accent: '#7be0ad' }),
  make('girl-kaia', 'Kaia', 'girl', 'long', 'tunic', { skin: 'porcelain', hair: 'sun' in { sun: 1 } ? 'chestnut' : 'chestnut', outfit: 'midnight', accent: '#ffb26b' }),
  make('girl-mila', 'Mila', 'girl', 'bun', 'dress', { skin: 'porcelain', hair: 'chestnut', outfit: 'teal', accent: '#ff8fab' }),
  make('girl-noor', 'Noor', 'girl', 'long', 'dress', { skin: 'cocoa', hair: 'ink', outfit: 'midnight', accent: '#c4a2ff' }),
  make('girl-rina', 'Rina', 'girl', 'bun', 'jumpsuit', { skin: 'sand', hair: 'ink', outfit: 'coral', accent: '#7cc6fe' }),
  make('girl-tessa', 'Tessa', 'girl', 'waves', 'skirt', { skin: 'honey', hair: 'chestnut', outfit: 'midnight', accent: '#ffd166' }),
  make('girl-anaya', 'Anaya', 'girl', 'ponytail', 'tunic', { skin: 'umber', hair: 'ink', outfit: 'teal', accent: '#7be0ad' }),
  make('girl-cleo', 'Cleo', 'girl', 'bob', 'skirt', { skin: 'cocoa', hair: 'chestnut', outfit: 'coral', accent: '#ffb26b' })
];

export const BOYS = [
  make('boy-kofi', 'Kofi', 'boy', 'curly', 'hoodie', { skin: 'cocoa', hair: 'ink', outfit: 'midnight', accent: '#ffd166' }),
  make('boy-tariq', 'Tariq', 'boy', 'fade', 'jacket', { skin: 'umber', hair: 'ink', outfit: 'teal', accent: '#7cc6fe' }),
  make('boy-leo', 'Leo', 'boy', 'short', 'tee', { skin: 'sand', hair: 'chestnut', outfit: 'coral', accent: '#ff8fab' }),
  make('boy-mateo', 'Mateo', 'boy', 'sidepart', 'varsity', { skin: 'honey', hair: 'ink', outfit: 'midnight', accent: '#f2c14e' }),
  make('boy-haruto', 'Haruto', 'boy', 'short', 'hoodie', { skin: 'porcelain', hair: 'ink', outfit: 'teal', accent: '#c4a2ff' }),
  make('boy-arjun', 'Arjun', 'boy', 'sidepart', 'jacket', { skin: 'honey', hair: 'ink', outfit: 'coral', accent: '#7be0ad' }),
  make('boy-diego', 'Diego', 'boy', 'curly', 'tee', { skin: 'sand', hair: 'chestnut', outfit: 'teal', accent: '#ffd166' }),
  make('boy-noah', 'Noah', 'boy', 'short', 'varsity', { skin: 'porcelain', hair: 'chestnut', outfit: 'midnight', accent: '#ff8fab' }),
  make('boy-ravi', 'Ravi', 'boy', 'fade', 'hoodie', { skin: 'cocoa', hair: 'ink', outfit: 'coral', accent: '#7cc6fe' }),
  make('boy-soren', 'Soren', 'boy', 'mohawk', 'jacket', { skin: 'porcelain', hair: 'chestnut', outfit: 'midnight', accent: '#7be0ad' }),
  make('boy-malik', 'Malik', 'boy', 'buzz', 'tee', { skin: 'umber', hair: 'ink', outfit: 'teal', accent: '#ffb26b' }),
  make('boy-kenji', 'Kenji', 'boy', 'mohawk', 'varsity', { skin: 'sand', hair: 'ink', outfit: 'coral', accent: '#c4a2ff' }),
  make('boy-felix', 'Felix', 'boy', 'sidepart', 'hoodie', { skin: 'porcelain', hair: 'chestnut', outfit: 'teal', accent: '#ffd166' }),
  make('boy-omar', 'Omar', 'boy', 'fade', 'jacket', { skin: 'honey', hair: 'ink', outfit: 'midnight', accent: '#ff8fab' }),
  make('boy-idris', 'Idris', 'boy', 'curly', 'tee', { skin: 'cocoa', hair: 'ink', outfit: 'coral', accent: '#7be0ad' })
];

export const roster = [...GIRLS, ...BOYS];

export const palettes = {
  hair: HAIR_COLORS,
  outfit: OUTFIT_COLORS,
  skin: SKIN_TONES
};
