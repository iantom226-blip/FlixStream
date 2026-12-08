import type {
  Episode,
  Genre,
  MediaDetails,
  MediaItem,
  SeasonSummary,
} from '../src/types/tmdb.ts';

export const MOVIE_GENRES: Genre[] = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 18, name: 'Drama' },
  { id: 14, name: 'Fantasy' },
  { id: 27, name: 'Horror' },
  { id: 9648, name: 'Mystery' },
  { id: 878, name: 'Sci-Fi' },
  { id: 53, name: 'Thriller' },
];

export const TV_GENRES: Genre[] = [
  { id: 10759, name: 'Action & Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 18, name: 'Drama' },
  { id: 9648, name: 'Mystery' },
  { id: 10765, name: 'Sci-Fi & Fantasy' },
];

export const ALL_GENRES: Genre[] = [...MOVIE_GENRES, ...TV_GENRES];

interface CuratedEntry extends MediaItem {
  tagline: string;
  cast: { id: number; name: string; character: string; profile_path: string | null }[];
  seasons?: SeasonSummary[];
}

export const CURATED_CATALOG: CuratedEntry[] = [
  {
    id: 693134,
    media_type: 'movie',
    title: 'Dune: Part Two',
    overview:
      'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
    poster_path: '/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg',
    backdrop_path: '/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg',
    release_date: '2024-02-27',
    vote_average: 8.3,
    vote_count: 5890,
    popularity: 940.5,
    genre_ids: [878, 12],
    runtime: 167,
    certification: 'PG-13',
    tagline: 'Long live the fighters.',
    cast: [
      { id: 1190668, name: 'Timothée Chalamet', character: 'Paul Atreides', profile_path: null },
      { id: 505710, name: 'Zendaya', character: 'Chani', profile_path: null },
      { id: 933238, name: 'Rebecca Ferguson', character: 'Lady Jessica', profile_path: null },
      { id: 16851, name: 'Javier Bardem', character: 'Stilgar', profile_path: null },
    ],
  },
  {
    id: 95396,
    media_type: 'tv',
    title: 'Severance',
    overview:
      'Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives. When a mysterious colleague appears outside of work, it begins a journey to discover the truth.',
    poster_path: '/lFf6LLrQjYldcZItzOkGmMMigP7.jpg',
    backdrop_path: '/ixgFmf1X59PUy2PPMp4iQSxh2D2.jpg',
    release_date: '2022-02-18',
    vote_average: 8.4,
    vote_count: 1640,
    popularity: 880.2,
    genre_ids: [18, 9648, 10765],
    number_of_seasons: 2,
    number_of_episodes: 19,
    certification: 'TV-MA',
    tagline: 'We are different people at work.',
    cast: [
      { id: 36801, name: 'Adam Scott', character: 'Mark Scout', profile_path: null },
      { id: 1219422, name: 'Britt Lower', character: 'Helly Riggs', profile_path: null },
      { id: 22226, name: 'Zach Cherry', character: 'Dylan George', profile_path: null },
      { id: 1241, name: 'John Turturro', character: 'Irving Bailiff', profile_path: null },
    ],
    seasons: [
      { id: 1, season_number: 1, name: 'Season 1', episode_count: 9 },
      { id: 2, season_number: 2, name: 'Season 2', episode_count: 10 },
    ],
  },
  {
    id: 106379,
    media_type: 'tv',
    title: 'Fallout',
    overview:
      'The story of haves and have-nots in a world in which there is almost nothing left to have. Two hundred years after the apocalypse, the gentle denizens of luxury fallout shelters are forced to return to the irradiated hellscape.',
    poster_path: '/AnsSKR9LuK0T9bAOcPVA3PUvyWj.jpg',
    backdrop_path: '/q8eejfqf0lcbZ8vO7t8T22v3n7C.jpg',
    release_date: '2024-04-10',
    vote_average: 8.3,
    vote_count: 2340,
    popularity: 825.0,
    genre_ids: [10759, 10765, 18],
    number_of_seasons: 1,
    number_of_episodes: 8,
    certification: 'TV-MA',
    tagline: 'The end of the world was just the beginning.',
    cast: [
      { id: 1477961, name: 'Ella Purnell', character: 'Lucy MacLean', profile_path: null },
      { id: 2436471, name: 'Aaron Moten', character: 'Maximus', profile_path: null },
      { id: 21007, name: 'Walton Goggins', character: 'The Ghoul', profile_path: null },
    ],
    seasons: [{ id: 1, season_number: 1, name: 'Season 1', episode_count: 8 }],
  },
  {
    id: 157336,
    media_type: 'movie',
    title: 'Interstellar',
    overview:
      'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
    poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg',
    backdrop_path: '/xJHokMbljvjADYdit5fK5VQsXEG.jpg',
    release_date: '2014-11-05',
    vote_average: 8.4,
    vote_count: 35600,
    popularity: 790.4,
    genre_ids: [12, 18, 878],
    runtime: 169,
    certification: 'PG-13',
    tagline: 'Mankind was born on Earth. It was never meant to die here.',
    cast: [
      { id: 10297, name: 'Matthew McConaughey', character: 'Cooper', profile_path: null },
      { id: 1813, name: 'Anne Hathaway', character: 'Brand', profile_path: null },
      { id: 83002, name: 'Jessica Chastain', character: 'Murph', profile_path: null },
    ],
  },
  {
    id: 126308,
    media_type: 'tv',
    title: 'Shōgun',
    overview:
      'In Japan in the year 1600, at the dawn of a century-defining civil war, Lord Yoshii Toranaga is fighting for his life as his enemies on the Council of Regents unite against him.',
    poster_path: '/7O4iVfOMQmdCSxhOg1WnzG1AgYT.jpg',
    backdrop_path: '/5zmiBoMzeeVdQ62no55JOJMY498.jpg',
    release_date: '2024-02-27',
    vote_average: 8.5,
    vote_count: 1420,
    popularity: 745.1,
    genre_ids: [18, 10759],
    number_of_seasons: 1,
    number_of_episodes: 10,
    certification: 'TV-MA',
    tagline: 'An epic saga of war, passion, and power.',
    cast: [
      { id: 9195, name: 'Hiroyuki Sanada', character: 'Lord Yoshii Toranaga', profile_path: null },
      { id: 1094058, name: 'Cosmo Jarvis', character: 'John Blackthorne', profile_path: null },
      { id: 2299092, name: 'Anna Sawai', character: 'Toda Mariko', profile_path: null },
    ],
    seasons: [{ id: 1, season_number: 1, name: 'Season 1', episode_count: 10 }],
  },
  {
    id: 533535,
    media_type: 'movie',
    title: 'Deadpool & Wolverine',
    overview:
      'A listless Wade Wilson toils away in civilian life with his days as the morally flexible mercenary, Deadpool, behind him. But when his homeworld faces an existential threat, Wade must suit-up again.',
    poster_path: '/8cdWjvZQUExUUTzyp4t6EDMubfO.jpg',
    backdrop_path: '/yDHYTfA3R0jFYba16jBB1ef8oIt.jpg',
    release_date: '2024-07-24',
    vote_average: 7.7,
    vote_count: 5890,
    popularity: 910.0,
    genre_ids: [28, 35, 878],
    runtime: 128,
    certification: 'R',
    tagline: 'Come together.',
    cast: [
      { id: 10859, name: 'Ryan Reynolds', character: 'Wade Wilson / Deadpool', profile_path: null },
      { id: 6968, name: 'Hugh Jackman', character: 'Logan / Wolverine', profile_path: null },
      { id: 2324569, name: 'Emma Corrin', character: 'Cassandra Nova', profile_path: null },
    ],
  },
  {
    id: 872585,
    media_type: 'movie',
    title: 'Oppenheimer',
    overview:
      'The story of J. Robert Oppenheimer’s role in the development of the atomic bomb during World War II.',
    poster_path: '/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    backdrop_path: '/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg',
    release_date: '2023-07-19',
    vote_average: 8.1,
    vote_count: 9300,
    popularity: 685.3,
    genre_ids: [18, 53],
    runtime: 181,
    certification: 'R',
    tagline: 'The world forever changes.',
    cast: [
      { id: 2037, name: 'Cillian Murphy', character: 'J. Robert Oppenheimer', profile_path: null },
      { id: 5081, name: 'Emily Blunt', character: 'Katherine Oppenheimer', profile_path: null },
      { id: 3223, name: 'Robert Downey Jr.', character: 'Lewis Strauss', profile_path: null },
    ],
  },
  {
    id: 94605,
    media_type: 'tv',
    title: 'Arcane',
    overview:
      'Amid the stark discord of twin cities Piltover and Zaun, two sisters fight on rival sides of a war between magic technologies and clashing convictions.',
    poster_path: '/fqldf2t8ztc93wn3kMXB73t3ctU.jpg',
    backdrop_path: '/q8bZ7zV6C89uE4vV4u6oM64tD2u.jpg',
    release_date: '2021-11-06',
    vote_average: 8.8,
    vote_count: 4520,
    popularity: 760.8,
    genre_ids: [16, 10759, 10765],
    number_of_seasons: 2,
    number_of_episodes: 18,
    certification: 'TV-14',
    tagline: 'Every legend has a beginning.',
    cast: [
      { id: 130640, name: 'Hailee Steinfeld', character: 'Vi (voice)', profile_path: null },
      { id: 1477961, name: 'Ella Purnell', character: 'Jinx (voice)', profile_path: null },
      { id: 1344105, name: 'Kevin Alejandro', character: 'Jayce (voice)', profile_path: null },
    ],
    seasons: [
      { id: 1, season_number: 1, name: 'Season 1', episode_count: 9 },
      { id: 2, season_number: 2, name: 'Season 2', episode_count: 9 },
    ],
  },
  {
    id: 335984,
    media_type: 'movie',
    title: 'Blade Runner 2049',
    overview:
      "Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what's left of society into chaos.",
    poster_path: '/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg',
    backdrop_path: '/ilRyazdMJwN05exqhwK4tMKBYZs.jpg',
    release_date: '2017-10-04',
    vote_average: 7.6,
    vote_count: 13600,
    popularity: 615.0,
    genre_ids: [878, 18, 9648],
    runtime: 164,
    certification: 'R',
    tagline: 'The key to the future is finally unearthed.',
    cast: [
      { id: 30614, name: 'Ryan Gosling', character: 'K', profile_path: null },
      { id: 3, name: 'Harrison Ford', character: 'Rick Deckard', profile_path: null },
      { id: 224513, name: 'Ana de Armas', character: 'Joi', profile_path: null },
    ],
  },
  {
    id: 100088,
    media_type: 'tv',
    title: 'The Last of Us',
    overview:
      'Twenty years after modern civilization has been destroyed, Joel, a hardened survivor, is hired to smuggle Ellie, a 14-year-old girl, out of an oppressive quarantine zone.',
    poster_path: '/uKvVjHNqB5VmOrdxqAt2F7J78ED.jpg',
    backdrop_path: '/uDgy6hyPd82kOHh6I95FLtLnj6p.jpg',
    release_date: '2023-01-15',
    vote_average: 8.6,
    vote_count: 5200,
    popularity: 710.6,
    genre_ids: [18, 10759],
    number_of_seasons: 2,
    number_of_episodes: 16,
    certification: 'TV-MA',
    tagline: 'When you are lost in the darkness, look for the light.',
    cast: [
      { id: 1253360, name: 'Pedro Pascal', character: 'Joel Miller', profile_path: null },
      { id: 1696016, name: 'Bella Ramsey', character: 'Ellie Williams', profile_path: null },
    ],
    seasons: [
      { id: 1, season_number: 1, name: 'Season 1', episode_count: 9 },
      { id: 2, season_number: 2, name: 'Season 2', episode_count: 7 },
    ],
  },
  {
    id: 27205,
    media_type: 'movie',
    title: 'Inception',
    overview:
      'Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets is offered a chance to regain his old life as payment for a task considered to be impossible.',
    poster_path: '/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg',
    backdrop_path: '/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg',
    release_date: '2010-07-15',
    vote_average: 8.4,
    vote_count: 36500,
    popularity: 640.0,
    genre_ids: [28, 878, 12],
    runtime: 148,
    certification: 'PG-13',
    tagline: 'Your mind is the scene of the crime.',
    cast: [
      { id: 6193, name: 'Leonardo DiCaprio', character: 'Dom Cobb', profile_path: null },
      { id: 24045, name: 'Joseph Gordon-Levitt', character: 'Arthur', profile_path: null },
      { id: 27578, name: 'Elliot Page', character: 'Ariadne', profile_path: null },
    ],
  },
  {
    id: 945961,
    media_type: 'movie',
    title: 'Alien: Romulus',
    overview:
      'While scavenging the deep ends of a derelict space station, a group of young space colonizers come face to face with the most terrifying life form in the universe.',
    poster_path: '/b33nnKl1GSFbao4l3fZDDqsMx0F.jpg',
    backdrop_path: '/9SSEUrSqhljBMzRe4aBTh17rUaC.jpg',
    release_date: '2024-08-13',
    vote_average: 7.3,
    vote_count: 2680,
    popularity: 780.4,
    genre_ids: [27, 878, 53],
    runtime: 119,
    certification: 'R',
    tagline: 'In space, no one can hear you scream.',
    cast: [
      { id: 1627494, name: 'Cailee Spaeny', character: 'Rain Carradine', profile_path: null },
      { id: 2354434, name: 'David Jonsson', character: 'Andy', profile_path: null },
    ],
  },
  {
    id: 1184918,
    media_type: 'movie',
    title: 'The Wild Robot',
    overview:
      "After a shipwreck, an intelligent robot called Roz is stranded on an uninhabited island. To survive the harsh environment, Roz bonds with the island's animals and cares for an orphaned baby goose.",
    poster_path: '/wTnV3PCVW5O92JMrFvvrRcV39RU.jpg',
    backdrop_path: '/417tYZ4XUyJrtyZXj7HpvWf1E8f.jpg',
    release_date: '2024-09-12',
    vote_average: 8.5,
    vote_count: 3450,
    popularity: 860.1,
    genre_ids: [16, 878, 12],
    runtime: 102,
    certification: 'PG',
    tagline: 'Discover your true nature.',
    cast: [
      { id: 1267329, name: "Lupita Nyong'o", character: 'Roz (voice)', profile_path: null },
      { id: 1253360, name: 'Pedro Pascal', character: 'Fink (voice)', profile_path: null },
    ],
  },
  {
    id: 414906,
    media_type: 'movie',
    title: 'The Batman',
    overview:
      'In his second year of fighting crime, Batman uncovers corruption in Gotham City that connects to his own family while facing a serial killer known as the Riddler.',
    poster_path: '/74xTEgt7R36Fpooo50r9T25onhq.jpg',
    backdrop_path: '/b0PlSFdDwbyK0cf5RxwDpaOJQvQ.jpg',
    release_date: '2022-03-01',
    vote_average: 7.7,
    vote_count: 10300,
    popularity: 590.4,
    genre_ids: [80, 9648, 53],
    runtime: 176,
    certification: 'PG-13',
    tagline: 'Unmask the truth.',
    cast: [
      { id: 11288, name: 'Robert Pattinson', character: 'Bruce Wayne / Batman', profile_path: null },
      { id: 37153, name: 'Zoë Kravitz', character: 'Selina Kyle', profile_path: null },
    ],
  },
  {
    id: 569094,
    media_type: 'movie',
    title: 'Spider-Man: Across the Spider-Verse',
    overview:
      'After reuniting with Gwen Stacy, Brooklyn’s full-time, friendly neighborhood Spider-Man is catapulted across the Multiverse, where he encounters the Spider Society.',
    poster_path: '/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg',
    backdrop_path: '/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg',
    release_date: '2023-05-31',
    vote_average: 8.4,
    vote_count: 7050,
    popularity: 670.9,
    genre_ids: [16, 28, 12],
    runtime: 140,
    certification: 'PG',
    tagline: "It's how you wear the mask that matters.",
    cast: [
      { id: 587506, name: 'Shameik Moore', character: 'Miles Morales (voice)', profile_path: null },
      { id: 130640, name: 'Hailee Steinfeld', character: 'Gwen Stacy (voice)', profile_path: null },
    ],
  },
  {
    id: 558449,
    media_type: 'movie',
    title: 'Gladiator II',
    overview:
      'Years after witnessing the death of the revered hero Maximus at the hands of his uncle, Lucius is forced to enter the Colosseum after his home is conquered by the tyrannical Emperors who now lead Rome.',
    poster_path: '/2cxhvwyEwRlysAmRH4iodkvo0z5.jpg',
    backdrop_path: '/euYIwmwkmz95mnXvufEmbL6ovhZ.jpg',
    release_date: '2024-11-13',
    vote_average: 6.9,
    vote_count: 1950,
    popularity: 840.7,
    genre_ids: [28, 12, 18],
    runtime: 148,
    certification: 'R',
    tagline: 'Prepare to be entertained.',
    cast: [
      { id: 2326151, name: 'Paul Mescal', character: 'Lucius Verus', profile_path: null },
      { id: 5292, name: 'Denzel Washington', character: 'Macrinus', profile_path: null },
      { id: 1253360, name: 'Pedro Pascal', character: 'Marcus Acacius', profile_path: null },
    ],
  },
  {
    id: 786892,
    media_type: 'movie',
    title: 'Furiosa: A Mad Max Saga',
    overview:
      'As the world fell, young Furiosa is snatched from the Green Place of Many Mothers and falls into the hands of a great Biker Horde led by the Warlord Dementus.',
    poster_path: '/iADOJ8Zymht2JPMoy3R7xceZprc.jpg',
    backdrop_path: '/wNAhuOZ3Zf84jCIlrcI6JhgmY5q.jpg',
    release_date: '2024-05-22',
    vote_average: 7.5,
    vote_count: 3560,
    popularity: 620.0,
    genre_ids: [28, 12, 878],
    runtime: 148,
    certification: 'R',
    tagline: 'Fury is born.',
    cast: [
      { id: 1397778, name: 'Anya Taylor-Joy', character: 'Furiosa', profile_path: null },
      { id: 74568, name: 'Chris Hemsworth', character: 'Dementus', profile_path: null },
    ],
  },
  {
    id: 66732,
    media_type: 'tv',
    title: 'Stranger Things',
    overview:
      'When a young boy vanishes, a small town uncovers a mystery involving secret experiments, terrifying supernatural forces, and one strange little girl.',
    poster_path: '/uOOtwVbSr4QDjAGIifLDwpb2Pdl.jpg',
    backdrop_path: '/56v2KjBlU4XaOv9rVYEQypROD7P.jpg',
    release_date: '2016-07-15',
    vote_average: 8.6,
    vote_count: 17800,
    popularity: 695.0,
    genre_ids: [18, 10765, 9648],
    number_of_seasons: 4,
    number_of_episodes: 34,
    certification: 'TV-14',
    tagline: 'One summer can change everything.',
    cast: [
      { id: 1356210, name: 'Millie Bobby Brown', character: 'Eleven', profile_path: null },
      { id: 1442069, name: 'Finn Wolfhard', character: 'Mike Wheeler', profile_path: null },
    ],
    seasons: [
      { id: 1, season_number: 1, name: 'Season 1', episode_count: 8 },
      { id: 2, season_number: 2, name: 'Season 2', episode_count: 9 },
      { id: 3, season_number: 3, name: 'Season 3', episode_count: 8 },
      { id: 4, season_number: 4, name: 'Season 4', episode_count: 9 },
    ],
  },
  {
    id: 1396,
    media_type: 'tv',
    title: 'Breaking Bad',
    overview:
      "Walter White, a New Mexico chemistry teacher, is diagnosed with Stage III cancer and given a prognosis of only two years left to live. He becomes filled with a sense of fearlessness and an unrelenting desire to secure his family's financial future at any cost.",
    poster_path: '/ztkUQFLlC19CCMYHW9o1zWhJRNq.jpg',
    backdrop_path: '/tsRy63Mu5cu8etL1X7ZLyf7UP1M.jpg',
    release_date: '2008-01-20',
    vote_average: 8.9,
    vote_count: 14600,
    popularity: 660.2,
    genre_ids: [18, 80],
    number_of_seasons: 5,
    number_of_episodes: 62,
    certification: 'TV-MA',
    tagline: 'Change the equation.',
    cast: [
      { id: 17419, name: 'Bryan Cranston', character: 'Walter White', profile_path: null },
      { id: 84497, name: 'Aaron Paul', character: 'Jesse Pinkman', profile_path: null },
    ],
    seasons: [
      { id: 1, season_number: 1, name: 'Season 1', episode_count: 7 },
      { id: 2, season_number: 2, name: 'Season 2', episode_count: 13 },
      { id: 3, season_number: 3, name: 'Season 3', episode_count: 13 },
      { id: 4, season_number: 4, name: 'Season 4', episode_count: 13 },
      { id: 5, season_number: 5, name: 'Season 5', episode_count: 16 },
    ],
  },
  {
    id: 70523,
    media_type: 'tv',
    title: 'Dark',
    overview:
      'A missing child causes four families to help each other for answers. What they could not imagine is that this mystery would be connected to innumerable other secrets of the small town.',
    poster_path: '/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg',
    backdrop_path: '/3lBDg3i6nn5R2NKFCJ6oKyUo2j5.jpg',
    release_date: '2017-12-01',
    vote_average: 8.4,
    vote_count: 6600,
    popularity: 540.3,
    genre_ids: [80, 18, 10765, 9648],
    number_of_seasons: 3,
    number_of_episodes: 26,
    certification: 'TV-MA',
    tagline: 'The question is not where, but when.',
    cast: [
      { id: 1472285, name: 'Louis Hofmann', character: 'Jonas Kahnwald', profile_path: null },
      { id: 1621652, name: 'Lisa Vicari', character: 'Martha Nielsen', profile_path: null },
    ],
    seasons: [
      { id: 1, season_number: 1, name: 'Season 1', episode_count: 10 },
      { id: 2, season_number: 2, name: 'Season 2', episode_count: 8 },
      { id: 3, season_number: 3, name: 'Season 3', episode_count: 8 },
    ],
  },
  {
    id: 94997,
    media_type: 'tv',
    title: 'House of the Dragon',
    overview:
      'The Targaryen dynasty is at the absolute apex of its power, with more than 15 dragons under their yoke. Most empires crumble from such heights. In the case of the Targaryens, their slow fall begins when King Viserys breaks with a century of tradition.',
    poster_path: '/7QMsOTMUswlwxJP0rTTZfmz2tX2.jpg',
    backdrop_path: '/etj8E2o0Bud0HkONVQPjyCkIvpv.jpg',
    release_date: '2022-08-21',
    vote_average: 8.4,
    vote_count: 5100,
    popularity: 730.4,
    genre_ids: [10765, 18, 10759],
    number_of_seasons: 2,
    number_of_episodes: 18,
    certification: 'TV-MA',
    tagline: 'Fire and blood.',
    cast: [
      { id: 136532, name: 'Matt Smith', character: 'Daemon Targaryen', profile_path: null },
      { id: 2150646, name: 'Emma D’Arcy', character: 'Rhaenyra Targaryen', profile_path: null },
    ],
    seasons: [
      { id: 1, season_number: 1, name: 'Season 1', episode_count: 10 },
      { id: 2, season_number: 2, name: 'Season 2', episode_count: 8 },
    ],
  },
  {
    id: 83867,
    media_type: 'tv',
    title: 'Andor',
    overview:
      'In an era filled with danger, deception and intrigue, Cassian Andor will discover the difference he can make in the struggle against the tyrannical Galactic Empire.',
    poster_path: '/59SVNwLfoMnZPPB6ukW6dlPxAdI.jpg',
    backdrop_path: '/ajztm40qDPqMONaSJhQ2PaNe2Xd.jpg',
    release_date: '2022-09-21',
    vote_average: 8.2,
    vote_count: 1320,
    popularity: 560.7,
    genre_ids: [10765, 10759, 18],
    number_of_seasons: 2,
    number_of_episodes: 24,
    certification: 'TV-14',
    tagline: 'Rebellion begins.',
    cast: [
      { id: 8688, name: 'Diego Luna', character: 'Cassian Andor', profile_path: null },
      { id: 1640, name: 'Stellan Skarsgård', character: 'Luthen Rael', profile_path: null },
    ],
    seasons: [
      { id: 1, season_number: 1, name: 'Season 1', episode_count: 12 },
      { id: 2, season_number: 2, name: 'Season 2', episode_count: 12 },
    ],
  },
  {
    id: 125988,
    media_type: 'tv',
    title: 'Silo',
    overview:
      'In a ruined and toxic future, thousands live in a giant silo deep underground. After its sheriff breaks a cardinal rule and residents die mysteriously, engineer Juliette starts to uncover shocking secrets.',
    poster_path: '/c2OijvbFkiBW1on097b6260g1nN.jpg',
    backdrop_path: '/n5FPNMJ0eRoiQrKGfUQQRAZeaxg.jpg',
    release_date: '2023-05-04',
    vote_average: 8.2,
    vote_count: 1180,
    popularity: 685.5,
    genre_ids: [10765, 18, 9648],
    number_of_seasons: 2,
    number_of_episodes: 20,
    certification: 'TV-MA',
    tagline: 'The truth will surface.',
    cast: [
      { id: 933238, name: 'Rebecca Ferguson', character: 'Juliette Nichols', profile_path: null },
      { id: 131, name: 'Tim Robbins', character: 'Bernard Holland', profile_path: null },
    ],
    seasons: [
      { id: 1, season_number: 1, name: 'Season 1', episode_count: 10 },
      { id: 2, season_number: 2, name: 'Season 2', episode_count: 10 },
    ],
  },
  {
    id: 155,
    media_type: 'movie',
    title: 'The Dark Knight',
    overview:
      'Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.',
    poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg',
    backdrop_path: '/dqK9Hag1054tghRQSqLSfrkvQnA.jpg',
    release_date: '2008-07-16',
    vote_average: 8.5,
    vote_count: 33100,
    popularity: 605.0,
    genre_ids: [18, 28, 80, 53],
    runtime: 152,
    certification: 'PG-13',
    tagline: 'Welcome to a world without rules.',
    cast: [
      { id: 3894, name: 'Christian Bale', character: 'Bruce Wayne / Batman', profile_path: null },
      { id: 1810, name: 'Heath Ledger', character: 'The Joker', profile_path: null },
    ],
  },
  {
    id: 545611,
    media_type: 'movie',
    title: 'Everything Everywhere All at Once',
    overview:
      'An aging Chinese immigrant is swept up in an insane adventure, where she alone can save what is important to her by connecting with the lives she could have led in other universes.',
    poster_path: '/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg',
    backdrop_path: '/ss0Os3uWJfQAENILHZUdX8Tt1OC.jpg',
    release_date: '2022-03-24',
    vote_average: 7.8,
    vote_count: 6600,
    popularity: 520.2,
    genre_ids: [28, 12, 878],
    runtime: 139,
    certification: 'R',
    tagline: 'The universe is so much bigger than you realize.',
    cast: [
      { id: 1620, name: 'Michelle Yeoh', character: 'Evelyn Quan Wang', profile_path: null },
      { id: 690, name: 'Ke Huy Quan', character: 'Waymond Wang', profile_path: null },
    ],
  },
  {
    id: 76341,
    media_type: 'movie',
    title: 'Mad Max: Fury Road',
    overview:
      'An apocalyptic story set in the furthest reaches of our planet, in a stark desert landscape where humanity is broken, and most everyone is crazed fighting for the necessities of life.',
    poster_path: '/hA2ple9q4qnwxp3hKVNhroipsir.jpg',
    backdrop_path: '/nlCHUWjY9XWbuEUQauCBgnY8ymF.jpg',
    release_date: '2015-05-13',
    vote_average: 7.6,
    vote_count: 22700,
    popularity: 510.1,
    genre_ids: [28, 12, 878],
    runtime: 120,
    certification: 'R',
    tagline: 'What a lovely day.',
    cast: [
      { id: 2524, name: 'Tom Hardy', character: 'Max Rockatansky', profile_path: null },
      { id: 6885, name: 'Charlize Theron', character: 'Imperator Furiosa', profile_path: null },
    ],
  },
];

export function getCatalogItemDetails(
  mediaType: 'movie' | 'tv',
  id: number
): MediaDetails | null {
  const entry = CURATED_CATALOG.find(
    (item) => item.id === id && item.media_type === mediaType
  );
  if (!entry) return null;

  const genres = entry.genre_ids
    .map((gid) => ALL_GENRES.find((g) => g.id === gid))
    .filter((g): g is Genre => Boolean(g));

  const recommendations = CURATED_CATALOG.filter(
    (item) =>
      item.id !== entry.id &&
      item.genre_ids.some((gid) => entry.genre_ids.includes(gid))
  ).slice(0, 8);

  return {
    ...entry,
    status: entry.media_type === 'tv' ? 'Returning Series' : 'Released',
    genres,
    cast: entry.cast,
    recommendations,
    seasons: entry.seasons,
    trailer_key: null,
  };
}

export function getCatalogSeasonEpisodes(
  id: number,
  seasonNumber: number
): Episode[] {
  const entry = CURATED_CATALOG.find(
    (item) => item.id === id && item.media_type === 'tv'
  );
  const season = entry?.seasons?.find((s) => s.season_number === seasonNumber);
  const count = season?.episode_count ?? 8;

  return Array.from({ length: count }, (_, idx) => {
    const epNum = idx + 1;
    return {
      id: id * 1000 + seasonNumber * 100 + epNum,
      episode_number: epNum,
      season_number: seasonNumber,
      name: `Episode ${epNum}`,
      overview: `${entry?.title ?? 'Series'} — Season ${seasonNumber}, Episode ${epNum}. Stream seamlessly via CineSrc.`,
      runtime: 48,
      still_path: entry?.backdrop_path ?? null,
      air_date: entry?.release_date ?? '2024-01-01',
      vote_average: entry?.vote_average ?? 8.2,
    };
  });
}
