// Demo campaign configuration. A null limit means that earning continues after
// the displayed milestones. The visual milestones never cap the reward.
export const referralCampaign = {
  id: 'trueonline-referral-demo',
  title: 'ชวนเพื่อน ยิ่งชวน ยิ่งคุ้ม',
  demo: true,
  amountPerMonth: 100,
  monthsPerFriend: 1,
  maxRewardedFriends: null,
  milestones: [1, 2, 3, 4, 5],
  qualifyingOrderStatus: 'completed'
};

export function referralEntries(orders) {
  const invitees = new Set();
  const entries = [];
  const sorted = orders.filter(order => order.referral && order.customerId)
    .sort((a, b) => a.submittedAt - b.submittedAt || a.id.localeCompare(b.id));
  for (const order of sorted) {
    if (invitees.has(order.customerId)) continue;
    invitees.add(order.customerId);
    entries.push(order);
  }
  return entries;
}

const orderStatus = {
  submitted: 'submitted', verified: 'waiting',
  scheduled: 'waiting', pending: 'waiting', en_route: 'waiting', rescheduled: 'waiting',
  completed: 'installed', failed: 'failed', cancelled: 'failed'
};

export function referralPerformance(entries, code, uses = {}, campaign = referralCampaign) {
  const invited = entries.filter(order => order.referral === code);
  const activated = invited.filter(order => order.status === campaign.qualifyingOrderStatus)
    .sort((a, b) => (a.activatedAt || a.updatedAt) - (b.activatedAt || b.updatedAt) || a.id.localeCompare(b.id));
  const qualified = activated.slice(0, campaign.maxRewardedFriends ?? activated.length);
  const rewarded = new Set(qualified.map(order => order.id));
  const friends = invited.map((order, index) => {
    const use = uses[order.id];
    const rewardMonths = rewarded.has(order.id) ? campaign.monthsPerFriend : 0;
    const usedMonths = Math.min(rewardMonths, use?.months || 0);
    return {
      id: order.id,
      number: index + 1,
      status: orderStatus[order.status] || 'submitted',
      updatedAt: Math.max(order.updatedAt, usedMonths ? use.updatedAt : 0),
      reward: {
        months: rewardMonths,
        usedMonths,
        state: !rewardMonths ? 'none' : usedMonths === rewardMonths ? 'used' : 'earned'
      }
    };
  });
  const earnedMonths = qualified.length * campaign.monthsPerFriend;
  return {
    friends,
    applied: invited.length,
    installed: activated.length,
    rewarded: rewarded.size,
    earnedMonths,
    amount: earnedMonths * campaign.amountPerMonth
  };
}
