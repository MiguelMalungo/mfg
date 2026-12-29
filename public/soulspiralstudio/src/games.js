// The seven games in the order of the page: what the scripts need to know of each. The words are in index.html; `door` is the number of its model (assets/models/d<n>.glb).
export const GAMES = [
  { id: 'the-pearl', door: 3, reel: 'pl', colour: '#fbf6ea', scenes: [['Serpent', 0], ['Palace', 8.37], ['Market', 14.87], ['Egypt', 21.7], ['Letter', 29.4], ['Robe', 39.07]] },
  { id: 'reefbreak', door: 7, reel: 'rb', colour: '#37bcae', scenes: [['The tube', 0.0], ['The wall', 4.6], ['The turn', 8.6], ['The air', 12.5], ['Windsurf', 16.5], ['The loop', 20.8]] },
  { id: 'angels-and-demons', door: 1, reel: 'ad', colour: '#ffd400', scenes: [['Botis', 0.0], ['Caliel', 4.4], ['Leraje', 8.5], ['Haziel', 12.9], ['Paimon', 17.1], ['Lauviah', 21.3]] },
  { id: 'o-labirinto-da-rainha', door: 2, reel: 'lr', colour: '#c01f2e', scenes: [['The hall', 0.0], ['The fall', 4.4], ['The garden', 8.7], ['The maze', 11.9], ['The guards', 15.9], ['A treat', 20.5]] },
  { id: 'the-wild-pendulum', door: 4, reel: 'wp', colour: '#f0a03a', scenes: [['The pond', 0], ['The chamber', 5.0], ['The plain', 9.6], ['The descent', 14.0], ['The ending', 18.8]] },
  { id: 'the-fourth-way', door: 5, reel: 'fw', colour: '#dcb15a', scenes: [['The plain', 0.0], ['The forest', 7.4], ['The tower', 11.8], ['The lake', 16.2], ['The ending', 20.8]] },
  { id: 'shadow-to-gold', door: 6, reel: 'stg', colour: '#e2a516', scenes: [['The masks', 0], ['The corridor', 5.0], ['The hall', 9.5], ['The gold', 14.1]] },
];
