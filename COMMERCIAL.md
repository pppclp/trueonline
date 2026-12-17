# TrueOnline Home Next commercial catalog

Last reviewed on 11 December 2026 (Thailand). The demo reads plan and add-on data from `src/commercial.js`. Prices are in THB per month before VAT unless specifically marked otherwise. Prices are illustrative for a new My Plan application. Address checks, customer privileges, booking and orders operate on demo data.

## Commercial evidence

| Data | Records used in this demo | Official source |
| --- | --- | --- |
| Base fibre, 12 / 24 months | 300/300 Mbps 499 / 499; 500/500 Mbps 599 / 499; 1000/500 Mbps 699 / 599; 1000/1000 Mbps 859 / 759 | [My Plan](https://www.true.th/trueonline/myplan/) |
| Access equipment | 20 GB SIM 120, Mesh WiFi 100 per point, Hybrid Router upgrade 80 | [My Plan](https://www.true.th/trueonline/myplan/) |
| Cameras | CCTV and 7-day cloud 99; with pet insurance 159; with fire insurance 179. Each is one camera on a 24-month contract. Only one camera can be added at initial signup. Early termination equipment charge is 1,290 per camera. | [My Plan](https://www.true.th/trueonline/myplan/) |
| TrueX Home Hub | Regular 179. A 24-month term applies. Early termination equipment charge is 2,490. | [My Plan](https://www.true.th/trueonline/myplan/), [Home Next FAQ](https://www.true.th/trueonline/home-next/) |
| Entertainment | Asian Combo with TrueID TV 200; NOW ENT 99; NOW ENT with TrueID TV 180; TrueID Game Hub 185.98 | [My Plan](https://www.true.th/trueonline/myplan/) |
| Signup fee | My Plan displays 890 (normal 2,000). The demo displays the quoted 890 distinctly from recurring charges. VAT treatment for this particular one-time fee is unconfirmed. | [My Plan](https://www.true.th/trueonline/myplan/) |

My Plan's FAQ limits SIMs to one and mesh units to four at initial signup. Its TV pack selector assigns a shared exclusivity marker to Asian Combo with a box, NOW ENT with a box, and NOW ENT without a box. At most one of these three options can be active. Selecting another camera configuration or one of those TV configurations replaces the prior selection in that category. A game subscription remains independent. The demo offers one Home Hub. Product images are served from local copies of the original My Plan assets.

My Plan specifically dates its 119 Home Hub offer to 22 May–30 November 2026. The Home Next product page continues to display 119 for a 24-month commitment. True's launch announcement mentions a 31 December end date alongside two promotions. The December applicability of 119 in this particular sales flow could not be reconciled. The demo estimates one Home Hub at its published regular price of 179, subject to confirmation. [My Plan](https://www.true.th/trueonline/myplan/) · [Home Next](https://www.true.th/trueonline/home-next/) · [Launch announcement](https://www.true.th/blog/en/trueonline-6/)

My Plan states monthly prices exclude VAT and supplies tax-inclusive examples. The demo calculates VAT on the recurring subtotal at 7%, rounded to satang. Its displayed VAT-inclusive example for the 99 NOW ENT offer on the official page is 105.97, while the listed before-tax amount gives 105.93 at 7%. Final official quotations, tax rounding, privileges, address-specific equipment and availability require confirmation. For insurance, the demo shows a short summary subject to policy terms, eligibility and activation by the provider. It assumes no personal eligibility, discount or claim entitlement. [My Plan](https://www.true.th/trueonline/myplan/)

## Recommendation assumptions

1. The questionnaire takes all five required answers. Their order and thresholds are defined in `qdata`. Representative counts for the open-ended buckets are 8 people, 14 personal devices, 5 streaming screens, 60 connected devices and 5 game consoles.
2. Estimate regular household traffic as the larger of 12 Mbps per simultaneous user and 4 Mbps per personal device. This avoids adding two estimates for the same activity. Add 8 Mbps per ordinary streaming screen or 25 Mbps for 4K/unknown, 0.6 Mbps per other connected device and 8 Mbps per gaming console (25 for a declared cloud-gaming household). Reserve 35% headroom and round upward.
3. Estimate upload using 3 Mbps per person (minimum 5 Mbps), plus 15 Mbps for work-from-home when selected. Apply the same headroom. These are prototype heuristics. They do not measure a line or estimate latency, radio coverage, installation availability or service uptime.
4. The minimum speed tier meeting both estimates is the speed baseline. Package suggestions consider contract price and stated budget including estimated VAT. Explicit speed priority can move the first result up within budget. Value priority can use the higher tier where monthly prices are identical. A card above the stated cap discloses the amount. Cheaper technically insufficient alternatives are labelled accordingly.
5. Selected product needs drive recommendations. An outdoor work or family context opens the optional mobile questions; the SIM recommendation requires mobile data demand. Choosing sufficient mobile data suppresses the recommendation. Weak WiFi can suggest Mesh, while work requiring backup can suggest Hybrid Router. Cloud gamers can see Game Hub. Pet care, security, insurance and smart home signals are matched independently. Paid extras begin empty. All add-ons can be skipped.

## Package and add-on recommendations — Version 15

My Plan was checked again on 12 December 2026. The shared catalog covers the three CCTV variants, all listed streaming apps and bundles (including WeTV), both gaming services, connectivity upgrades, and TrueX Home Hub. AI Game requires a selected TV-box package. CCTV options replace one another. Other add-on choices are checked against included services as well as current selections. Sports subscriptions require confirmation of catalog availability. Solar interest requires a separate demo confirmation, carries no recurring charge, and is recorded only in browser demo state.

Recurring totals sum the published tax-inclusive lines where the figures reconcile with the reference, and otherwise estimate VAT from the published pre-tax amounts. TrueVisions NOW ENT (99 before VAT, 105.97 advertised with VAT) and TrueID+ (54.87 before VAT, 59 advertised with VAT) have unreconciled source values; details show those reference values and the totals stay labelled as estimates. The single-payment fee is separate. Exact price, equipment, area-specific availability, contract terms and offers must be confirmed before real signup.
