/* Every record on the shelf, in the order they stand. A record is one experience.
   The song is audio/<id>.mp3, the sleeve is img/covers/<id>.webp and the label img/labels/<id>.webp. */
const RECORDS = [
  { id: 'hithub', name: 'HitHub', when: 'January 2026 to now', plays: '"Feeling", one of my own tracks', line: 'Founder: The missing tool for music producers. Version control, collaboration, and a modern workflow for artists and studios.' },
  { id: 'aurorian', name: 'Aurorian', when: 'October 2026 to now', plays: 'Saxophone, vibraphone, electric piano and strings', line: 'Founder: Your life in orbit. Building healthy habits and a disciplined life in a motivating manner.' },
  { id: 'maize-digital', name: 'Maize Digital', when: 'September 2026 to now', plays: 'Guitar, strings, horns, bass and hand claps', line: 'Co-Founder: Look as good online as you do in person. Freelance digital consulting agency co-founded with my roommate.' },
  { id: 'data-science-team', name: 'Michigan Data Science Team', when: 'September 2026 to now', plays: 'Strings, piano, bass and drums', line: 'Building software to connect clinics and hospitals with excess medical supplies to reduce waste.' },
  { id: 'build-and-launch', name: 'Michigan Build and Launch', when: 'September 2024 to May 2025', plays: 'Organ, bass, drums and tambourine', line: 'Worked in two startup teams to build consumer facing technology at the University of Michigan.' },
  { id: 'michigan', name: 'University of Michigan', when: 'August 2024 - Present', plays: 'Drums, bass, horns and hand claps', line: 'Data science, with a minor in entrepreneurship. Go Blue!' },
  { id: 'volk', name: 'Volk Corporation', when: 'Summers of 2024, 2025 and 2026', plays: 'Horns, guitar, organ, bass and drums', line: 'Three summers modernizing the internal infrastructure and turning raw business data into valuable decision making metrics.' },
  { id: 'deca', name: 'DECA', when: '2020 to 2024, all through high school', plays: 'Piano, bass, drums and finger snaps', line: 'Two-time national champion in a team decision making event.' },
  { id: 'good-cheer', name: 'Operation Good Cheer', when: '2021 to 2024', plays: 'Vibraphone, piano, strings and tambourine', line: 'President of Operation Good Cheer chapter connecting underprivileged children in Detroit with holiday gifts.' },
  { id: 'cupboard', name: 'Maize and Blue Cupboard', when: '2020 to 2021, and August 2026 to now', plays: 'Guitar, vibraphone, bass and shaker', line: 'Volunteer at a University of Michigan food pantry for students.' },
  { id: 'travel', name: 'Travel', plays: 'Guitar, saxophone, vibraphone and shaker', line: 'Where I’ve been and what it means' },
  { id: 'future', name: 'My Future', plays: 'Piano, strings, horns, bass and drums', line: 'Read about what I see myself doing in the future!' },
  { id: 'grant-flynn', name: 'Grant Flynn', when: 'Still recording', plays: 'The whole band', line: 'Who I am, what I do, and what my future might look like.' }
];

const PAGES = {};
const ARROW = '<svg class="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
const PLAY = '<svg class="pp" viewBox="0 0 24 24" aria-hidden="true"><path class="i-play" d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z"/><path class="i-pause" d="M7 5h3.4v14H7zM13.6 5H17v14h-3.4z"/></svg>';
