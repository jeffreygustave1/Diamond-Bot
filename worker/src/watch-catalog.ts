const seasonalCollections = [
  { id: 'christmas', title: 'Christmas Movies', season: 'winter', keywords: ['Christmas', 'holiday', 'family', 'winter'] },
  { id: 'halloween', title: 'Halloween Movies', season: 'fall', keywords: ['Halloween', 'horror', 'spooky', 'family-friendly'] },
  { id: 'valentines', title: "Valentine's Day Movies", season: 'winter', keywords: ['romance', 'love', 'comedy'] },
  { id: 'easter', title: 'Easter & Spring Movies', season: 'spring', keywords: ['Easter', 'spring', 'family'] },
  { id: 'summer', title: 'Summer Movies', season: 'summer', keywords: ['summer', 'beach', 'adventure'] },
  { id: 'thanksgiving', title: 'Thanksgiving Movies', season: 'fall', keywords: ['Thanksgiving', 'family', 'gratitude'] },
  { id: 'new-year', title: 'New Year Celebrations', season: 'winter', keywords: ['New Year', 'celebration'] },
];

function currentSeason(month: number): string {
  if (month === 11 || month <= 1) return 'winter';
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  return 'fall';
}

export function getWatchCatalog(now = new Date()) {
  const month = now.getUTCMonth();
  const day = now.getUTCDate();
  const season = currentSeason(month);
  const isHaitianFlagDay = month === 4 && day === 18;
  return {
    service: 'DIAMOND Watch',
    season,
    featured: seasonalCollections.filter((item) => item.season === season),
    collections: seasonalCollections,
    celebrations: [
      {
        id: 'haitian-flag-day',
        title: 'Haitian Flag Day',
        date: '05-18',
        active: isHaitianFlagDay,
        theme: { background: '#111111', primary: '#D71920', secondary: '#111111', flagStyle: 'historic-black-and-red' },
        description: 'A May 18 celebration of Haitian history, culture, music, and community.',
        collections: ['Haitian history', 'Haitian culture', 'Haitian documentaries', 'Haitian family films'],
      },
    ],
    playback: {
      supportedDirectFileTypes: ['.mp4', '.webm', '.ogv'],
      requiresHttps: true,
      note: 'Watch parties synchronize supported direct video files. Streaming-platform catalogs require authorized provider integrations; DIAMOND does not bypass subscriptions or DRM.',
    },
  };
}
