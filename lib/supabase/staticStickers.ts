export interface Sticker {
  id: number;
  code: string;
  country_code: string;
  country_name: string;
  flag_emoji: string;
  number: number;
  player_name: string;
  sticker_type: 'player' | 'logo' | 'special';
}

const countries = ['BRA', 'ARG', 'FRA', 'GER', 'ESP', 'POR', 'MEX', 'KOR', 'CAN', 'ITA', 'USA'];
const countryNames = ['Brasil', 'Argentina', 'França', 'Alemanha', 'Espanha', 'Portugal', 'México', 'Coreia do Sul', 'Canadá', 'Itália', 'Estados Unidos'];
const emojis = ['🇧🇷', '🇦🇷', '🇫🇷', '🇩🇪', '🇪🇸', '🇵🇹', '🇲🇽', '🇰🇷', '🇨🇦', '🇮🇹', '🇺🇸'];

export function generateStaticStickers(): Sticker[] {
  const stickers: Sticker[] = [];
  let id = 1;

  // FIFA World Cup Special Stickers (FWC 1 to 30)
  for (let i = 1; i <= 30; i++) {
    stickers.push({
      id: id++,
      code: `FWC ${i}`,
      country_code: 'FWC',
      country_name: 'FIFA',
      flag_emoji: '🌍',
      number: i,
      player_name: `Especial FWC ${i}`,
      sticker_type: (i === 1 || i === 2) ? 'logo' : 'special'
    });
  }

  // Country Selection Stickers (32 per country)
  for (let i = 0; i < countries.length; i++) {
    const c = countries[i];
    const cName = countryNames[i];
    const cEmoji = emojis[i];
    
    for (let j = 1; j <= 32; j++) {
      let stickerType: 'player' | 'logo' | 'special' = 'player';
      let name = '';
      
      if (j === 1) {
        stickerType = 'logo';
        name = `Escudo ${cName}`;
      } else if (j === 13) {
        stickerType = 'special';
        name = `Foto do Time ${cName}`;
      } else if (j >= 29 && j <= 32) {
        stickerType = 'special';
        if (j === 29) name = `Extra Ação ${cName} A`;
        else if (j === 30) name = `Extra Ação ${cName} B`;
        else if (j === 31) name = `Extra Lenda ${cName} A`;
        else name = `Extra Lenda ${cName} B`;
      } else {
        // Jogadores: de 2 a 12 (11 slots) e de 14 a 28 (15 slots) -> Total de 26 slots
        stickerType = 'player';
        if (c === 'BRA') {
          const braPlayers = [
            'Alisson', 'Bento', 'Ederson', // Goleiros
            'Marquinhos', 'Gabriel Magalhães', 'Éder Militão', 'Bremer', // Zagueiros
            'Danilo', 'Yan Couto', 'Guilherme Arana', 'Wendell', // Laterais
            'Casemiro', 'Bruno Guimarães', 'Douglas Luiz', 'João Gomes', 'Lucas Paquetá', 'Andreas Pereira', // Meias
            'Vinicius Júnior', 'Rodrygo', 'Gabriel Martinelli', 'Raphinha', 'Endrick', 'Savinho', 'Pedro', 'Luiz Henrique', 'Estêvão' // Atacantes
          ];
          const idx = j < 13 ? j - 2 : j - 3;
          name = braPlayers[idx] || `Jogador ${c} ${j < 13 ? j - 1 : j - 2}`;
        } else if (c === 'ARG') {
          const argPlayers = [
            'Emiliano Martínez', 'Gerónimo Rulli', 'Walter Benítez', // Goleiros
            'Cristian Romero', 'Nicolás Otamendi', 'Lisandro Martínez', 'Germán Pezzella', // Zagueiros
            'Nahuel Molina', 'Gonzalo Montiel', 'Nicolás Tagliafico', 'Marcos Acuña', // Laterais
            'Rodrigo De Paul', 'Enzo Fernández', 'Alexis Mac Allister', 'Leandro Paredes', 'Giovani Lo Celso', 'Exequiel Palacios', 'Guido Rodríguez', // Meias
            'Lionel Messi', 'Angel Di María', 'Lautaro Martínez', 'Julián Álvarez', 'Alejandro Garnacho', 'Nicolás González', 'Valentín Carboni', 'Giuliano Simeone' // Atacantes
          ];
          const idx = j < 13 ? j - 2 : j - 3;
          name = argPlayers[idx] || `Jogador ${c} ${j < 13 ? j - 1 : j - 2}`;
        } else if (c === 'GER') {
          const gerPlayers = [
            'Marc-André ter Stegen', 'Manuel Neuer', 'Oliver Baumann', // Goleiros
            'Antonio Rüdiger', 'Jonathan Tah', 'Nico Schlotterbeck', 'Waldemar Anton', // Zagueiros
            'Joshua Kimmich', 'Benjamin Henrichs', 'David Raum', 'Maximilian Mittelstädt', // Laterais
            'Toni Kroos', 'Robert Andrich', 'Pascal Groß', 'Ilkay Gündogan', 'Leon Goretzka', 'Emre Can', // Meias
            'Florian Wirtz', 'Jamal Musiala', 'Leroy Sané', 'Serge Gnabry', 'Kai Havertz', 'Thomas Müller', 'Niclas Füllkrug', 'Deniz Undav', 'Chris Führich' // Atacantes
          ];
          const idx = j < 13 ? j - 2 : j - 3;
          name = gerPlayers[idx] || `Jogador ${c} ${j < 13 ? j - 1 : j - 2}`;
        } else if (c === 'FRA') {
          const fraPlayers = [
            'Mike Maignan', 'Brice Samba', 'Alphonse Areola', // Goleiros
            'William Saliba', 'Dayot Upamecano', 'Ibrahima Konaté', 'Benjamin Pavard', // Zagueiros
            'Jules Koundé', 'Jonathan Clauss', 'Theo Hernández', 'Ferland Mendy', // Laterais
            'Aurélien Tchouaméni', 'Eduardo Camavinga', 'Adrien Rabiot', 'N\'Golo Kanté', 'Youssouf Fofana', 'Antoine Griezmann', // Meias
            'Kylian Mbappé', 'Ousmane Dembélé', 'Marcus Thuram', 'Olivier Giroud', 'Randal Kolo Muani', 'Kingsley Coman', 'Bradley Barcola', 'Warren Zaïre-Emery', 'Moussa Diaby' // Atacantes
          ];
          const idx = j < 13 ? j - 2 : j - 3;
          name = fraPlayers[idx] || `Jogador ${c} ${j < 13 ? j - 1 : j - 2}`;
        } else {
          name = `Jogador ${c} ${j < 13 ? j - 1 : j - 2}`;
        }
      }

      stickers.push({
        id: id++,
        code: `${c} ${j}`,
        country_code: c,
        country_name: cName,
        flag_emoji: cEmoji,
        number: j,
        player_name: name,
        sticker_type: stickerType
      });
    }
  }

  return stickers;
}

const staticStickers = generateStaticStickers();
export const stickersMap = new Map(staticStickers.map(s => [s.id, s]));
export const stickersByCodeMap = new Map(staticStickers.map(s => [s.code, s]));
export default staticStickers;
