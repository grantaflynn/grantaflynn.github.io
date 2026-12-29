/* Every record on the shelf, in the order they stand. A record is one experience.
   The song is audio/<id>.mp3, the sleeve is img/covers/<id>.webp and the label img/labels/<id>.webp. */
const RECORDS = [
  { id: 'hithub', name: 'HitHub', what: 'Version control for musicians', when: 'January 2026 to now', plays: '"Feeling", one of my own tracks', line: 'Every version of a song, kept and labelled.' },
  { id: 'aurorian', name: 'Aurorian', what: 'A planner you keep alive', when: 'October 2026 to now', plays: 'Saxophone, vibraphone, electric piano and strings', line: 'Your week as a solar system.' },
  { id: 'maize-digital', name: 'Maize Digital', what: 'Web studio, co-founder', when: 'September 2026 to now', plays: 'Guitar, strings, horns, bass and hand claps', line: 'Websites for small businesses, built with my roommate.' },
  { id: 'data-science-team', name: 'Michigan Data Science Team', what: 'Medical supply search', when: 'September 2026 to now', plays: 'Strings, piano, bass and drums', line: 'Getting surplus medical supplies to clinics that need them.' },
  { id: 'premier-league', name: 'Premier League model', what: 'Predicting soccer matches', when: 'December 2026', plays: 'A crowd clapping, horns, organ and drums', line: 'Three models, 26 seasons, and the bookmakers to beat.' },
  { id: 'build-and-launch', name: 'Michigan Build and Launch', what: 'Software club', when: 'September 2024 to May 2025', plays: 'Organ, bass, drums and tambourine', line: 'Two products built with engineers and business students.' },
  { id: 'michigan', name: 'University of Michigan', what: 'Data science student', when: 'August 2024 to now', plays: 'Drums, bass, horns and hand claps', line: 'Data science, with a minor in entrepreneurship.' },
  { id: 'volk', name: 'Volk Corporation', what: 'Data and technology intern', when: 'Summers of 2024, 2025 and 2026', plays: 'Horns, guitar, organ, bass and drums', line: 'Three summers turning sales data into decisions.' },
  { id: 'deca', name: 'DECA', what: 'Business case competitions', when: '2020 to 2024, all through high school', plays: 'Piano, bass, drums and finger snaps', line: 'Two-time national champion in a two-person case event.' },
  { id: 'good-cheer', name: 'Operation Good Cheer', what: 'Chapter president', when: '2021 to 2024', plays: 'Vibraphone, piano, strings and tambourine', line: 'Holiday gifts for children in the local area.' },
  { id: 'cupboard', name: 'Maize and Blue Cupboard', what: 'Food pantry volunteer', when: '2020 to 2021, and August 2026 to now', plays: 'Guitar, vibraphone, bass and shaker', line: 'From the delivery truck to the pantry shelves.' },
  { id: 'grant-flynn', name: 'Grant Flynn', what: 'About me', when: 'Still recording', plays: 'The whole band', line: 'Who I am, what I use, and a piano you can play.' }
];

const PAGES = {};
const ARROW = '<svg class="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
const PLAY = '<svg class="pp" viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z"/><path class="i-pause" d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/></svg>';
