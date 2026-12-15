import type { RouteRow } from "@/lib/routes/types";
import { isRouteFacts } from "@/lib/travelpayouts/types";

// Guides to the airlines that sell the cheapest fares in our data: what the
// cheapest fare includes, and how changes work.
//
// Every fact below is paraphrased from the airline's own website, linked in
// `sources`, on the `checkedOn` date. Keep it that way:
//   - No fee amount unless the airline publishes it on a linked page.
//   - No logos, brand colours or wording copied from the airline.
//   - Neutral tone: describe the policy, don't judge it.
// Policies change, so re-check every airline at least once a quarter and
// update `checkedOn` (it is shown on the page and used as dateModified).

export interface AirlineSource {
  label: string;
  url: string;
}

export interface AirlineBag {
  label: string;
  value: string;
  detail: string;
}

export interface Airline {
  slug: string;
  name: string;
  // How the airline appears in our fare data (subsidiaries that sell under the same rules included).
  fareNames: string[];
  fareNamesNote?: string;
  checkedOn: string;
  title: string;
  description: string;
  summary: string;
  bags: AirlineBag[];
  bagNotes: string[];
  flightChanges: string[];
  nameChanges: string[];
  sources: AirlineSource[];
}

export const AIRLINES: Airline[] = [
  {
    slug: "ryanair",
    name: "Ryanair",
    fareNames: ["Ryanair", "Ryanair UK", "Malta Air", "Lauda Europe"],
    fareNamesNote: "Includes fares on Ryanair UK, Malta Air and Lauda Europe, Ryanair Group airlines whose flights are sold by Ryanair.",
    checkedOn: "2026-12-15",
    title: "Ryanair Baggage Allowance: What the Cheapest Fare Includes",
    description:
      "What Ryanair's cheapest fare includes: the free small bag size, the 10kg cabin bag option, checked bags, and how flight and name changes work.",
    summary:
      "Every Ryanair fare includes one small bag that fits under the seat. A bigger cabin bag comes with the Priority & 2 Cabin Bags option, and checked bags are added separately. Here is what each option allows, and how flight and name changes work, as set out in Ryanair's help centre.",
    bags: [
      {
        label: "Included with every fare",
        value: "1 small bag, 40 x 30 x 20 cm",
        detail: "It must fit under the seat in front of you, such as a handbag or laptop bag.",
      },
      {
        label: "Bigger cabin bag",
        value: "10kg, 55 x 40 x 20 cm",
        detail:
          "Comes with Priority & 2 Cabin Bags, together with your small bag and priority boarding. It goes in the overhead locker.",
      },
      {
        label: "Checked bags",
        value: "10kg, 20kg or 23kg",
        detail:
          "Added separately and dropped at the check-in desk before security. You can add up to three 20kg bags and one 23kg bag on a booking.",
      },
    ],
    bagNotes: [
      "A baby travelling on a parent's lap has no cabin bag allowance, but you can bring a baby bag of up to 5kg (45 x 35 x 20 cm) and two items of baby equipment free of charge.",
    ],
    flightChanges: [
      "Ryanair charges a change fee per person, per flight, plus any difference in fare. If the new fare is cheaper, the difference is not refunded.",
      "Within 24 hours of booking, you can fix small date or time mistakes, or reverse a route booked the wrong way round, without the change fee. Any fare difference still applies.",
      "The fee amounts are listed in Ryanair's Table of Fees.",
    ],
    nameChanges: [
      "Name changes are allowed on all bookings for a fee: online up to 24 hours before departure, or through Ryanair or at the airport up to 2 hours before. The fee is higher if Ryanair's customer service team makes the change.",
      "Free, once per passenger: swapping the first and last name within 48 hours of booking, and changing up to three characters per name up to 48 hours before departure.",
      "Ryanair does not need middle names on a booking.",
    ],
    sources: [
      { label: "Ryanair's Bag Policy", url: "https://help.ryanair.com/hc/en-gb/articles/12888036565521-Ryanair-s-Bag-Policy" },
      {
        label: "How much does it cost to change my flights?",
        url: "https://help.ryanair.com/hc/en-gb/articles/12891192262161-How-much-does-it-cost-to-change-my-flights",
      },
      {
        label: "What passenger details on my booking can I change online?",
        url: "https://help.ryanair.com/hc/en-gb/articles/12890364450961-What-passenger-details-on-my-booking-can-I-change-online",
      },
    ],
  },
  {
    slug: "easyjet",
    name: "easyJet",
    fareNames: ["easyJet"],
    checkedOn: "2026-12-15",
    title: "easyJet Baggage Allowance: What the Cheapest Fare Includes",
    description:
      "What easyJet's cheapest fare includes: the free under-seat bag, the large cabin bag, hold luggage weights, and how flight and name changes work.",
    summary:
      "Every easyJet fare includes one small cabin bag that goes under the seat. A large cabin bag and hold luggage cost extra, unless your fare or easyJet Plus membership includes them. Here is what each allows, and how changes work, as set out on easyJet's help pages.",
    bags: [
      {
        label: "Included with every fare",
        value: "1 small bag, 45 x 36 x 20 cm",
        detail:
          "The size includes handles and wheels. It can weigh up to 15kg, as long as you can lift it yourself, and goes under the seat in front of you.",
      },
      {
        label: "Large cabin bag",
        value: "15kg, 56 x 45 x 25 cm",
        detail:
          "Goes in the overhead locker and comes with Speedy Boarding. Adding it online is cheaper than at the boarding gate, where it costs £60. easyJet Plus members and Inclusive Plus fares can bring one, subject to space.",
      },
      {
        label: "Hold luggage",
        value: "15kg or 23kg",
        detail:
          "Up to three bags per person, with extra weight in 3kg steps and no single bag over 32kg. Add bags online up to two hours before departure: at the airport bag drop it costs £60.",
      },
    ],
    bagNotes: [
      "The most cabin bags anyone can bring is two: the small bag, plus a large one if you have booked it or your fare or membership includes it.",
      "People travelling on the same booking can pool their hold luggage weight, as long as no single bag weighs more than 32kg.",
    ],
    flightChanges: [
      "You can change the time, date or destination up to two hours before departure, even after checking in.",
      "A change fee applies per passenger, per flight, plus any difference in fare. If the new fare is lower, nothing is refunded.",
      "A change applies to everyone on the booking. To change it for only some passengers, contact easyJet's customer services.",
      "After a change, check in again and get a new boarding pass.",
    ],
    nameChanges: [
      "Title changes and spelling mistakes of up to three characters per name are free online or in the easyJet app.",
      "Other name changes cost a fee per passenger changed, per flight. The amount is on easyJet's fees and charges page.",
      "The name on the booking must match the passenger's ID, including middle names.",
    ],
    sources: [
      { label: "Cabin bags", url: "https://www.easyjet.com/en/help/baggage/cabin-bags" },
      { label: "Hold luggage", url: "https://www.easyjet.com/en/help/baggage/hold-luggage" },
      { label: "Change flight and change name", url: "https://www.easyjet.com/en/help/booking-and-check-in/change-flight-change-name" },
    ],
  },
  {
    slug: "wizz-air",
    name: "Wizz Air",
    fareNames: ["Wizz Air", "Wizz Air UK", "Wizz Air Malta"],
    fareNamesNote: "Includes fares on Wizz Air UK and Wizz Air Malta, Wizz Air group airlines sold on the same website.",
    checkedOn: "2026-12-15",
    title: "Wizz Air Baggage Allowance: What the Cheapest Fare Includes",
    description:
      "What Wizz Air's cheapest fare includes: the free carry-on bag size and weight, the WIZZ Priority trolley bag, checked bags, and how changes work.",
    summary:
      "Every Wizz Air fare includes one free carry-on bag that fits under the seat. A trolley bag comes only with WIZZ Priority, and the basic fare includes no checked bag. Here is what each allows, and how changes work, as set out in Wizz Air's help centre.",
    bags: [
      {
        label: "Included with every fare",
        value: "1 carry-on bag, 40 x 30 x 20 cm, 10kg",
        detail:
          "It must fit under the seat in front of you. Handles don't count towards the size, and wheels may add no more than 5 cm.",
      },
      {
        label: "Trolley bag",
        value: "10kg, 55 x 40 x 23 cm",
        detail:
          "Only available with WIZZ Priority, which also gives you priority check-in and boarding. It goes in the overhead locker.",
      },
      {
        label: "Checked bags",
        value: "10kg, 20kg, 26kg or 32kg",
        detail:
          "Not included in the basic fare: the WIZZ Go and WIZZ Plus bundles include one. Each passenger can buy at most one 10kg bag.",
      },
    ],
    bagNotes: [
      "You can also bring a coat, a phone and reading material for the flight, plus duty-free shopping bought after security.",
      "Wizz Air lists a surcharge of €13 per kg at the airport for overweight checked bags, so weigh them before you go.",
    ],
    flightChanges: [
      "You can change the date, time or destination online up to 3 hours before the scheduled departure. A flight change fee applies, plus any difference in fare.",
      "With WIZZ Flex there is no flight change fee, and you can change the booking for everyone or for individual passengers.",
      "Wizz Air accepts only credit card payments for changes.",
    ],
    nameChanges: [
      "One free correction per booking, online: up to three characters, completing an abbreviated name, fixing the title, or swapping the first and last name.",
      "Changing to a different passenger costs a name change fee per passenger, per flight. Making the change through the call centre adds a call centre fee.",
      "Name changes can be made online up to 3 hours before the scheduled departure.",
      "If your surname changed through marriage or divorce, Wizz Air changes it free of charge: contact them through the claim form on their website.",
    ],
    sources: [
      {
        label: "Cabin baggage",
        url: "https://www.wizzair.com/en-gb/help-centre/booking-information-and-services/baggage/baggage-allowance/cabin-baggage",
      },
      {
        label: "Checked-in baggage",
        url: "https://www.wizzair.com/en-gb/help-centre/booking-information-and-services/baggage/baggage-allowance/checked-in-baggage",
      },
      {
        label: "Date, time and destination changes",
        url: "https://www.wizzair.com/en-gb/help-centre/booking-modification/flight-change/date-time-and-destination-changes",
      },
      { label: "Name change", url: "https://www.wizzair.com/en-gb/help-centre/booking-modification/passenger-details-change/name-change" },
    ],
  },
  {
    slug: "pegasus",
    name: "Pegasus Airlines",
    fareNames: ["Pegasus Airlines"],
    checkedOn: "2026-12-15",
    title: "Pegasus Baggage Allowance: What the Cheapest Fare Includes",
    description:
      "What Pegasus Airlines' Light, Saver, Saver Plus and Comfort Flex bundles include: the under-seat bag, cabin bag and checked bags, and change rules.",
    summary:
      "Pegasus sells international flights in four bundles. The cheapest, Light, includes only a small bag that fits under the seat; a cabin bag and checked bags start with Saver. Here is what each includes, and how changes work, as set out in Pegasus's general rules.",
    bags: [
      {
        label: "Included in every bundle",
        value: "1 under-seat bag, 40 x 30 x 15 cm, 3kg",
        detail:
          "On international and Cyprus flights. It is smaller and lighter than the free bag on many low-cost airlines, so check yours. It is all the Light bundle includes.",
      },
      {
        label: "Cabin bag",
        value: "8kg, 55 x 40 x 23 cm",
        detail:
          "Included in the Saver, Saver Plus and Comfort Flex bundles on international flights, but not in Light. On domestic flights within Turkey, every bundle includes one.",
      },
      {
        label: "Checked bags",
        value: "20kg, from the Saver bundle",
        detail:
          "Saver, Saver Plus and Comfort Flex include 20kg of checked baggage on international flights. Light includes none, but you can buy baggage allowance separately.",
      },
    ],
    bagNotes: [
      "Saver Plus adds seat selection (except extra-legroom seats) and a sandwich. Comfort Flex adds flexible changes and cancellations.",
    ],
    flightChanges: [
      "What a change costs depends on your bundle and fare class. On some of the cheapest fare classes, international tickets cannot be changed or refunded. On others, a change made 2 hours or more before departure costs 40% of the fare (not counting the service fee), plus any fare difference.",
      "Comfort Flex has no transaction fee for a change or cancellation made up to 2 hours before departure. Pegasus also sells a Free Cancellation add-on with the ticket.",
      "If you bought on Pegasus's own website or app, you can change or cancel without the transaction charge within 24 hours of buying, if the flight is more than 72 hours away. The window is shorter closer to departure.",
    ],
    nameChanges: [
      "Pegasus does not allow the name on a ticket to be changed once it has been booked, so check the spelling against your passport before you pay.",
    ],
    sources: [
      { label: "Flight Bundles", url: "https://www.flypgs.com/en/travel-services/flight-services/flight-packages" },
      { label: "General Rules", url: "https://www.flypgs.com/en/useful-info/info-about-flights/general-rules" },
      { label: "Frequently Asked Questions", url: "https://www.flypgs.com/en/useful-info/other-info/frequently-asked-questions" },
    ],
  },
  {
    slug: "frontier",
    name: "Frontier Airlines",
    fareNames: ["Frontier Airlines"],
    checkedOn: "2026-12-15",
    title: "Frontier Bag Policy: What the Cheapest Fare Includes",
    description:
      "What Frontier's cheapest fare includes: the free personal item size, carry-on and checked bag limits, and current change, cancel and name change fees.",
    summary:
      "Every Frontier fare includes one personal item. A carry-on bag and checked bags cost extra, unless a bundle or Elite status includes them. Here is what each allows, and how changes and cancellations work, as set out on Frontier's website.",
    bags: [
      {
        label: "Included with every fare",
        value: "1 personal item, 18 x 14 x 8 in",
        detail: "Up to 35 lb, with handles, wheels and straps counted in the size.",
      },
      {
        label: "Carry-on bag",
        value: "35 lb, 24 x 16 x 10 in",
        detail:
          "Costs extra, and Frontier says the best price is when you book. Adding Board First lets you board with Group 1 and guarantees overhead bin space.",
      },
      {
        label: "Checked bag",
        value: "40 lb, 62 linear in",
        detail:
          "Costs extra and must be bought at least 60 minutes before your flight. Airport prices are higher, and Frontier's Bag Price Checker shows the price for your trip.",
      },
    ],
    bagNotes: ["Frontier's bundles and Elite status include some bags. Its bag page shows what each one includes."],
    flightChanges: [
      "For bookings made on or after September 25, 2026, on Basic and Standard fares: changes are free 60 or more days before departure, and cost $149 per passenger, each way, from 59 days before (including the same day).",
      "Cancelling a Basic or Standard fare costs $149 per passenger, each way. The rest of the value is kept as a travel credit, less certain carrier charges.",
      "Bundles (Economy, Premium, Business and First) and Bizfare or Economy Fare have no change or cancel fee. Bookings made before September 25, 2026 have lower fees.",
      "You pay any fare difference. If the new trip costs less, the difference is not kept.",
      "If you don't check in at least 60 minutes before departure, or board 20 minutes before, Frontier cancels the ticket as a no-show, along with the rest of the trip.",
    ],
    nameChanges: [
      "One free name correction per passenger: fixing spelling or up to three characters, swapped names, adding a middle name or suffix, or changing a nickname to a legal name. Ask through Frontier's agent chat.",
      "Changing to a different traveler costs a $75 name change fee plus any fare difference. If you also change the dates or cities, the change fee applies as well.",
      "Legal name changes are free with valid documentation.",
    ],
    sources: [
      { label: "Bag Options", url: "https://www.flyfrontier.com/travel/travel-info/bag-options/" },
      { label: "Change Policy", url: "https://www.flyfrontier.com/travel/travel-info/change-policy/" },
      { label: "Can I change the name on my ticket?", url: "https://faq.flyfrontier.com/help/can-i-change-the-name-on-my-ticket" },
    ],
  },
];

export function getAirline(slug: string): Airline | undefined {
  return AIRLINES.find((a) => a.slug === slug);
}

export function airlinePath(airline: Airline): string {
  return `/airlines/${airline.slug}`;
}

// The airline guide for a name as it appears in our fare data, if we have one.
export function airlineForFareName(name: string): Airline | undefined {
  return AIRLINES.find((a) => a.fareNames.includes(name));
}

// Guides for the airlines on a route's cheapest fares, in the order they appear there.
export function airlinesOnRoute(airlineNames: string[]): Airline[] {
  const found: Airline[] = [];
  for (const name of airlineNames) {
    const airline = airlineForFareName(name);
    if (airline && !found.includes(airline)) found.push(airline);
  }
  return found;
}

// Routes where this airline is among the airlines on the cheapest fares, with
// those where it is the most common first.
export function routesForAirline(routes: RouteRow[], airline: Airline): RouteRow[] {
  const rank = (route: RouteRow) => {
    const names = isRouteFacts(route.route_facts) ? route.route_facts.airlines : [];
    const i = names.findIndex((n) => airline.fareNames.includes(n));
    return i === -1 ? null : i;
  };
  return routes
    .map((route) => ({ route, rank: rank(route) }))
    .filter((r): r is { route: RouteRow; rank: number } => r.rank !== null && r.route.cheapest_price !== null)
    .sort((a, b) => Number(a.rank > 0) - Number(b.rank > 0) || (a.route.cheapest_price ?? 0) - (b.route.cheapest_price ?? 0))
    .map((r) => r.route);
}
