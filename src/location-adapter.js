// Local search catalog. Points are approximate area centers and coverage is simulated.
export const pointForPosition = (latitude, longitude) => ({
  x: (longitude - 100.54) * 3600,
  y: (13.73 - latitude) * 3600,
});

const places = [
  { id: 'punnawithi', name: 'ปุณณวิถี', street: 'ซอยสุขุมวิท 101 แขวงบางจาก เขตพระโขนง', province: 'กรุงเทพมหานคร', zip: '10260', aliases: 'punnawithi punnavithi sukhumvit bang chak 101', lat: 13.689, lng: 100.608, coverage: 'available' },
  { id: 'bangna', name: 'บางนาเหนือ', street: 'ถนนสุขุมวิท เขตบางนา', province: 'กรุงเทพมหานคร', zip: '10260', aliases: 'bang na bangna sukhumvit', lat: 13.669, lng: 100.613, coverage: 'available' },
  { id: 'bangphli', name: 'บางพลี', street: 'บางพลีใหญ่ อำเภอบางพลี', province: 'สมุทรปราการ', zip: '10540', aliases: 'bang phli bangpli samut prakan', lat: 13.604, lng: 100.706, coverage: 'available' },
  { id: 'samyan', name: 'แอชตัน จุฬา–สีลม', street: 'ถนนพระราม 4 ย่านสามย่าน เขตบางรัก', province: 'กรุงเทพมหานคร', zip: '10500', aliases: 'ashton chula silom แอชตัน จุฬา สีลม sam yan samyan', condo: true, lat: 13.732, lng: 100.53, coverage: 'available' },
  { id: 'rama9', name: 'ไอดีโอ พระราม 9–อโศก', street: 'ถนนพระราม 9 เขตห้วยขวาง', province: 'กรุงเทพมหานคร', zip: '10310', aliases: 'ideo rama 9 asoke rama9 ไอดีโอ พระรามเก้า อโศก', condo: true, lat: 13.76, lng: 100.571, coverage: 'available' },
  { id: 'silom', name: 'สีลม', street: 'แขวงสีลม เขตบางรัก', province: 'กรุงเทพมหานคร', zip: '10500', aliases: 'si lom silom bang rak bangrak', lat: 13.725, lng: 100.524, coverage: 'survey' },
  { id: 'khlongtoei', name: 'คลองเตย', street: 'เขตคลองเตย', province: 'กรุงเทพมหานคร', zip: '10110', aliases: 'khlong toei khlongtoei klongtoey', lat: 13.721, lng: 100.552, coverage: 'unavailable' },
].map(place => ({...place, point: pointForPosition(place.lat, place.lng)}));

const normalize = value => value.normalize('NFKC').toLowerCase()
  .replace(/[๐-๙]/g, digit => String(digit.charCodeAt(0) - 0x0e50))
  .replace(/[-–—]+/g, ' ').replace(/\s+/g, ' ').trim();
const stripHousePrefix = value => normalize(value).replace(/^บ้านเลขที่\s*/u, '');
export const houseNumber = value => stripHousePrefix(value).match(/^(\d{1,4}(?:\/\d{1,4})?)(?=\s+\S)/u)?.[1];
export const postcode = value => normalize(value).match(/(?:^|\s)(\d{5})(?:\s|$)/)?.[1];
export const postcodeOnly = value => /^(?:รหัสไปรษณีย์\s*)?\d{5}$/u.test(
  stripHousePrefix(value).slice(houseNumber(value)?.length || 0).trim(),
);
export const searchable = value => postcodeOnly(value) || (normalize(value).match(/\p{L}/gu)?.length || 0) >= 2;

function similar(token, word) {
  if (token.length < 4 || /^\d/.test(token) || Math.abs(token.length - word.length) > 1) return false;
  if (token.length === word.length) {
    const differences = [...token].map((letter, at) => letter === word[at] ? -1 : at).filter(at => at >= 0);
    if (differences.length === 1) return true;
    const [a, b] = differences;
    return differences.length === 2 && b === a + 1 && token[a] === word[b] && token[b] === word[a];
  }
  const [shorter, longer] = token.length < word.length ? [token, word] : [word, token];
  const index = [...shorter].findIndex((letter, at) => letter !== longer[at]);
  return index === -1 || shorter.slice(index) === longer.slice(index + 1);
}

export function findPlaces(text, condosOnly = false) {
  if (!searchable(text)) return [];
  const number = condosOnly ? '' : houseNumber(text);
  const query = stripHousePrefix(text).slice(number?.length || 0).trim().replace(/^รหัสไปรษณีย์\s*/u, '');
  const tokens = query.split(/\s+/).filter(Boolean);
  return places.flatMap(place => {
    if (condosOnly && !place.condo) return [];
    const name = normalize(place.name);
    const primary = normalize(name + ' ' + place.aliases);
    const haystack = normalize([primary, place.street, place.province, place.zip, place.province === 'กรุงเทพมหานคร' ? 'กรุงเทพฯ bangkok' : ''].join(' '));
    const exact = tokens.every(token => haystack.includes(token));
    if (!exact && !(condosOnly && tokens.every(token => haystack.includes(token) || primary.split(' ').some(word => similar(token, word))))) return [];
    const rank = !exact ? 4 : query === place.zip || query === name ? 0 : name.startsWith(query) ? 1 : primary.includes(query) ? 2 : 3;
    return [{place, rank}];
  }).sort((a,b) => a.rank - b.rank).map(result => result.place);
}

export const diagramPlaces = places;
export const placeById = id => places.find(p => p.id === id);
export const fullAddress = p => [p.street, p.province, p.zip].filter(Boolean).join(' ');
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const placesNearPoint = (point, condosOnly = false, radius = 55) => places
  .filter(place => Boolean(place.condo) === condosOnly && distance(point, place.point) <= radius)
  .sort((a, b) => distance(point, a.point) - distance(point, b.point));

export function demoCoverage(placeId, confirmed) {
  return confirmed ? placeById(placeId)?.coverage || 'survey' : 'survey';
}
