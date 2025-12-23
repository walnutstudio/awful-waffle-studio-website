
import { Game, GameStatus } from '../types';

export const games: Game[] = [
  {
    id: 1,
    title: 'Artillery Tycoon | Military Strategy & Factory Simulation Game',
    tagline: 'The future is now.',
    description: 'Choices shape city and inhabitants; deep customization, tactical turn-based combat, stunningly realized world RPG!',
    longDescription: 'Dive into the neon-drenched metropolis of Neo-Kyoto in Cybernetic Horizon. As a rogue android detective, you\'ll navigate a world of corporate espionage, advanced technology, and moral ambiguity. Your choices will shape the fate of the city and its inhabitants. Featuring deep character customization, tactical turn-based combat, and a stunningly realized world, this is an RPG experience unlike any other.',
    genre: 'Simulation',
    status: GameStatus.Released,
    imageFolder: 'data\\Artillery Tycoon',
    steamUrl: 'https://store.steampowered.com/app/3370510/Artillery_Tycoon/',
    detailsUrl: '#/games/artillery-tycoon',
    releaseDate: 'April 2025',
  },
  {
    id: 2,
    title: 'Logistics Battalion',
    tagline: 'Build, supply, and sustain the war machine.',
    description: 'Coordinate vital WW2 supply lines! Manage food, ammo, and fuel to keep your troops advancing. Expand your base, upgrade logistics, and secure victory through strategy.',
    longDescription: 'Take on the role as a WW2 supply manager and make sure the troops in your sector get what they need to push the enemy back. Choose between food, ammunition and fuel, who needs what and how much. The success of the troops largely depend on you supplying them! Manage your supply point, expand it and gain more soldiers for quicker deliveries and upgrading equipment.',
    genre: 'Action-Adventure',
    status: GameStatus.Released,
    imageFolder: 'Logistics Battalion',
    steamUrl: '#',
    releaseDate: 'January 2026',
  },
  {
    id: 3,
    title: 'Operation Vanguard',
    tagline: 'Every mission counts. Every decision defines victory.',
    description: 'Lead an elite task force on high-stakes missions across global warzones. Plan, strike, and outsmart the enemy in this tactical action experience.',
    longDescription: 'Operation Vanguard puts you in command of a specialized unit sent to handle the world’s most dangerous conflicts. Build your team, manage resources, and plan every move with precision. Each mission demands a balance between stealth, firepower, and intelligence. Adapt to unpredictable environments, face evolving enemy tactics, and prove your skill as a true commander. Success is not just about pulling the trigger — it’s about thinking two steps ahead.',
    genre: 'Tactical Action / Strategy Hybrid',
    status: GameStatus.Upcoming,
    imageFolder: 'data\\Operation Vanguard',
    steamUrl: '#',
    releaseDate: 'Coming 2026',
  },
];
