// Synthetic aggregates attached to the existing selectable demo coverage locations.
const areas = {
  samyan: [{scope:'โครงการเดียวกัน', counts:[14, 8, 4]}, {scope:'รัศมี 300 เมตร', counts:[22, 16, 8]}],
  punnawithi: [{scope:'รัศมี 300 เมตร', counts:[10, 9, 6]}, {scope:'รัศมี 500 เมตร', counts:[21, 32, 11]}],
  bangna: [{scope:'รัศมี 1 กิโลเมตร', counts:[18, 29, 14]}]
};
const tiers = ['300/300 Mbps','500/500 Mbps','1,000 Mbps'];
export const neighborhoodRules = { minimumHouseholds:30, minimumBucket:5 };

export function neighborhoodPicks({pinConfirmed,coverage,locPlaceId}, rules = neighborhoodRules) {
  if (!pinConfirmed || coverage !== 'available' || !Object.hasOwn(areas,locPlaceId)) return null;
  for (const {scope,counts} of areas[locPlaceId]) {
    const total = counts.reduce((sum,count)=>sum+count,0);
    // Suppress the entire view when a small bucket could be inferred from totals.
    if (total < rules.minimumHouseholds || counts.some(count=>count<rules.minimumBucket)) continue;
    return {scope, total, picks:counts.map((count,index)=>({name:tiers[index],percent:Math.round(100*count/total)}))
      .sort((a,b)=>b.percent-a.percent)};
  }
  return null;
}
