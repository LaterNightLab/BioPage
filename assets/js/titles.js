/* Single source of truth for every title on the site. Plain script (no modules)
   so pages work from file:// and GitHub Pages. All copy in English.

   Required: slug, name, kind, theme, tagline, accent, icon, shots, primary, secondary.
     theme      background shader + particles + page styling ('santa', 'nonna', 'pulse', 'forge', 'court', 'sink', 'word');
                must match data-theme on the page's <html> (see assets/js/fx.js and assets/css/game.css)
   Optional:
     free       short line under the buttons (price, platforms)
     logo, logoSize   official logo, replaces the text title
     scene, sceneSmall   full-bleed hero art (1920 / 960 px wide); without it the hero shows the shots in a device
     cover      art for the home panel (default: the scene)
     device     'phone' | 'desktop'
     toy        playable moment: 'chimneys' | 'lineup' | 'mosaic' | 'counter'
     pillars    { heading, items: [{ title, text }] }   three reasons to play, nothing more
     controls   [{ keys, title }]
     closing    one line above the last Play button
     details    { notes: string[], downloads: [{label,url}], checksums: [{label,value}], privacy: [{label,url}] }   collapsed
     hidden     true = not listed on the home nor in "More games"; the page still works by URL
   primary.live === false renders a disabled button with primary.soonLabel. */
window.LNL_TITLES = [
  {
    slug: 'santa-rooftop-rush',
    name: 'Santa Is Running',
    kind: 'game',
    theme: 'santa',
    tagline: 'One night. Ten chimneys. Before dawn.',
    free: 'Free in your browser and on Windows',
    accent: '#3ccf7a',
    icon: 'assets/icons/santa-is-running.webp',
    logo: 'assets/logos/santa-is-running.svg',
    logoSize: [560, 226],
    scene: 'assets/games/santa/scene.webp',
    sceneSmall: 'assets/games/santa/scene-960.webp',
    shots: ['SRR-screenshot3.webp', 'assets/games/santa/shot1.webp', 'assets/games/santa/shot3.webp', 'assets/games/santa/shot4.webp'],
    primary: { label: 'Play now', url: 'https://santa-is-running.pages.dev/' },
    secondary: [{ label: 'Microsoft Store', url: 'https://apps.microsoft.com/detail/9MTFKC2QBFC2' }],
    device: 'desktop',
    toy: 'chimneys',
    pillars: {
      heading: 'He never stops running. You do the rest.',
      items: [
        { title: 'Dodge the rooftops', text: 'Switch lanes, jump the fences, slide under the fairy lights.' },
        { title: 'Beat the sunrise', text: 'The sun is up at 06:00. Every crash costs you 3.5 seconds of night.' },
        { title: 'Chase the S rank', text: 'Clean deliveries and a fast finish take you from D to S.' }
      ]
    },
    controls: [
      { keys: ['A', 'D'], title: 'Change lane' },
      { keys: ['W'], title: 'Jump' },
      { keys: ['S'], title: 'Slide' },
      { keys: ['Q'], title: 'Red gift, left' },
      { keys: ['E'], title: 'Green gift, right' }
    ],
    closing: 'The sun is coming up. Santa is still out there.',
    details: {
      notes: ['No in-app purchases, no personal data collected. Rated PEGI 3 / USK 0.', 'Runs in your browser or on Windows 10/11.'],
      privacy: [{ label: 'Privacy policy', url: 'https://santa-is-running.pages.dev/privacy.html' }]
    }
  },
  {
    slug: 'nonna-vs-food-crimes',
    name: 'Nonna vs Food Crimes',
    kind: 'game',
    theme: 'nonna',
    tagline: 'Pineapple on pizza. Cream in carbonara. Nonna has seen enough.',
    free: 'Free in your browser, phone included',
    accent: '#ffd25a',
    icon: 'assets/icons/nonna-vs-food-crimes.webp',
    logo: 'assets/logos/nonna-vs-food-crimes.webp',
    logoSize: [1024, 598],
    scene: 'assets/games/nonna/scene.webp',
    sceneSmall: 'assets/games/nonna/scene-960.webp',
    cover: 'assets/games/nonna/portrait.webp',
    shots: ['assets/games/nonna/shot1.webp', 'assets/games/nonna/shot2.webp', 'assets/games/nonna/shot3.webp', 'assets/games/nonna/shot4.webp'],
    primary: { label: 'Play now', url: 'https://nonna-vs-food-crimes.pages.dev/' },
    secondary: [{ label: 'Play on itch.io', url: 'https://laternightlab.itch.io/nonna-vs-food-crimines' }],
    device: 'desktop',
    toy: 'lineup',
    pillars: {
      heading: 'You move. Nonna throws.',
      items: [
        { title: 'Arm the kitchen', text: 'Boomerang slippers, orbiting rolling pins, exploding meatballs.' },
        { title: 'Survive the courses', text: 'Weapons and upgrades carry over from one dish to the next.' },
        { title: 'Stock the pantry', text: 'Spend your coins between runs on permanent family secrets.' }
      ]
    },
    controls: [
      { keys: ['W', 'A', 'S', 'D'], title: 'Move Nonna' },
      { keys: ['Mouse'], title: 'Pick upgrades' },
      { keys: ['Touch'], title: 'Joystick on phones' }
    ],
    closing: 'Pineapple on pizza must be stopped.',
    details: {
      notes: ['An action roguelite made in the late night hours, playable in 5 languages.'],
      privacy: [
        { label: 'Privacy policy (web version)', url: 'https://nonna-vs-food-crimes.pages.dev/legal/privacy.html?lang=en' },
        { label: 'Privacy policy (Windows / Store version)', url: 'privacy-nonna-vs-food-crimes.html' }
      ]
    }
  },
  {
    slug: 'master-work',
    name: 'Master Work',
    kind: 'game',
    theme: 'forge',
    tagline: 'Run, grab, forge, deliver. Finish your mosaic before your rival does.',
    free: 'For Windows 10 and 11',
    accent: '#f0b43c',
    icon: 'MW-icon.webp',
    cover: 'MW-screenshot2.webp',
    shots: ['MW-screenshot1.webp', 'MW-screenshot2.webp', 'MW-screenshot3.webp', 'MW-screenshot4.webp'],
    primary: { label: 'Get it on itch.io', url: 'https://laternightlab.itch.io/master-work' },
    secondary: [{ label: 'Windows installer', url: 'https://github.com/LaterNightLab/BioPage/releases/download/master-work-windows/MasterWork-Setup.exe' }],
    device: 'desktop',
    toy: 'mosaic',
    pillars: {
      heading: 'A race with a hammer in your hand',
      items: [
        { title: 'Grab it first', text: 'Wood, iron, leather, gold and crystal. The baskets are shared.' },
        { title: 'Waste nothing', text: 'Leftovers go in the bin. Six wasted pieces and you are out.' },
        { title: 'Outwit six rivals', text: 'From Gigi the Errand Boy to Otto the Master Builder.' }
      ]
    },
    controls: [
      { keys: ['W', 'A', 'S', 'D'], title: 'Move' },
      { keys: ['E'], title: 'Grab, forge, lay' },
      { keys: ['Q'], title: 'Master hammer' },
      { keys: ['F'], title: 'Sit down, speed up' }
    ],
    closing: 'The wall is waiting for your last tile.',
    details: {
      notes: [
        'Installer about 45 MB, portable zip about 61 MB. No administrator rights needed.',
        'The game is not code-signed yet, so Windows SmartScreen may show a warning: choose More info, then Run anyway.',
        'Portable version: unzip the folder anywhere and run MasterWork.exe, keeping all the files together.'
      ],
      downloads: [{ label: 'Portable zip for Windows', url: 'https://github.com/LaterNightLab/BioPage/releases/download/master-work-windows/MasterWork-Windows.zip' }],
      checksums: [
        { label: 'SHA-256 installer', value: 'e57a418503c25a128ace6306ef449250a0859adcbb4f265718f0c240c47c15ff' },
        { label: 'SHA-256 zip', value: '0f4b69452e008ee2fd91e732df11340ecf1ccb2f5be187cd023ccf7f80335359' }
      ]
    }
  },
  {
    slug: 'solitaire-pulse',
    name: 'Solitaire Pulse',
    kind: 'game',
    theme: 'pulse',
    tagline: 'Solitaire with a heartbeat. Race the clock or duel a real opponent.',
    free: 'Klondike and Spider, on web, Windows and Android',
    accent: '#f5b82e',
    icon: 'SP icon.webp',
    cover: 'SP icon.webp',
    shots: ['SP Screenshot1.webp', 'SP Screenshot3.webp', 'SP Screenshot4.webp'],
    primary: { label: 'Play on itch.io', url: 'https://laternightlab.itch.io/solitaire-pulse' },
    secondary: [
      { label: 'Microsoft Store', url: 'https://apps.microsoft.com/detail/9ND2CRS3P1Q5?hl=neutral&gl=IT&ocid=pdpshare' },
      { label: 'Game Jolt', url: 'https://gamejolt.com/games/solitarepulse/1051936' }
    ],
    device: 'desktop',
    pillars: {
      heading: 'Pick your pulse',
      items: [
        { title: 'Relax', text: 'No timer, no connection. Just you and the cards.' },
        { title: 'Time', text: 'Every second drains your score. Every good move earns it back.' },
        { title: 'Challenge', text: '1v1 online. Finish first or be the last one standing.' }
      ]
    },
    closing: 'A new daily challenge is already dealt.',
    details: {
      notes: ['Monthly leaderboards, daily challenges, trophies, friends and a power-up shop.'],
      privacy: [{ label: 'Privacy policy', url: 'privacy.html' }]
    }
  },
  {
    slug: 'ballers21',
    name: 'Ballers21',
    kind: 'app',
    theme: 'court',
    tagline: 'You play 21. It keeps the score.',
    free: 'Free, no login, nothing to install',
    accent: '#ff7a1f',
    icon: 'B21 Screenshot1.webp',
    cover: 'B21 Screenshot1.webp',
    shots: ['B21 Scrennshot1.webp', 'B21 Scrennshot2.webp', 'B21 Scrennshot3.webp'],
    primary: { label: 'Open the app', url: 'https://baller21.vercel.app/' },
    secondary: [],
    device: 'phone',
    toy: 'counter',
    pillars: {
      heading: 'No more arguments. Just ball.',
      items: [
        { title: 'Solo or squads', text: 'It handles the rotation, so everyone knows whose turn it is.' },
        { title: 'Live ranking', text: 'The leaderboard moves with every basket.' },
        { title: 'Match point alerts', text: 'It calls the tension when someone gets close to 21.' }
      ]
    },
    closing: 'Add your players and check the ball.'
  },
  {
    slug: 'sync-or-sink',
    hidden: true,
    name: 'Sync or Sink',
    kind: 'game',
    theme: 'sink',
    tagline: 'Something is surfacing. Coming soon.',
    accent: '#22d3ee',
    icon: null,
    shots: [],
    primary: { label: 'Follow on itch.io', url: 'https://laternightlab.itch.io/' },
    secondary: []
  },
  {
    slug: 'wordfall-veyra',
    hidden: true,
    name: 'Wordfall: Veyra',
    kind: 'game',
    theme: 'word',
    tagline: 'The letters are already falling. Coming soon.',
    accent: '#b76cff',
    icon: null,
    shots: [],
    primary: { label: 'Follow on itch.io', url: 'https://laternightlab.itch.io/' },
    secondary: []
  }
];
