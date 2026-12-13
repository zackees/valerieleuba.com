"use strict";

// These homes extend the sample inventory only in the scrolling edition.
homes.push(
  {
    id: "richmond", city: "Richmond", county: "Contra Costa", area: "Richmond",
    price: 785000, beds: 2, baths: 1, size: "1,105", title: "Poppy Cottage",
    description: "A path through a native garden leads to a tiled archway. The front terrace has room for two chairs and a morning pot of coffee."
  },
  {
    id: "emeryville", city: "Emeryville", county: "Alameda", area: "Emeryville",
    price: 865000, beds: 1, baths: 1.5, size: "1,320", title: "Bay Window Loft",
    description: "A double-height living room looks out over the water. Exposed brick, oak floors and steel windows recall the building’s industrial roots."
  },
  {
    id: "waterfront", city: "Alameda", county: "Alameda", area: "Alameda",
    price: 1725000, beds: 3, baths: 2, size: "1,880", title: "Waterfront House",
    description: "The deck opens onto a waterfront path. Across the Bay, the first lights of the city come on just as the sun slips behind the hills."
  },
  {
    id: "redwoods", city: "Oakland", county: "Alameda", area: "Oakland Hills",
    price: 1150000, beds: 2, baths: 2, size: "1,510", title: "Redwood A-Frame",
    description: "A wall of glass rises to the peak of the roof. A sheltered deck looks out into the woods, and a sleeping loft sits above the living room."
  },
  {
    id: "courtyard", city: "Walnut Creek", county: "Contra Costa", area: "Walnut Creek",
    price: 2395000, beds: 5, baths: 4, size: "3,285", title: "Olive Courtyard",
    description: "The kitchen and dining room open onto a stone courtyard. An old olive tree shades one end of the pool and frames the view from the main bedroom."
  },
  {
    id: "north-berkeley", city: "Berkeley", county: "Alameda", area: "North Berkeley",
    price: 1785000, beds: 4, baths: 2.5, size: "2,320", title: "Shingle Craftsman",
    description: "A long porch runs along the front of this shingled home. Four bedrooms upstairs leave room downstairs for a library and a generous dining table."
  }
);

const searchFilters = $("#search .filters");
const stickyFilters = $(".filter-bar .filters");
const feed = $("#grid");
const more = $("#more-homes");
const cities = [...new Set(homes.map(home => home.city))].sort();
const prices = [800000, 1000000, 1250000, 1500000, 1750000, 2000000, 2500000];
const fields = `
  <label><span>Location</span><select name="area">
    ${options(["East Bay", "Alameda County", "Contra Costa County", ...cities])}
  </select></label>
  <label><span>Max price</span><select name="budget">
    <option value="">Any price</option>
    ${prices.map(price => `<option value="${price}">${money(price)}</option>`).join("")}
  </select></label>
  <label><span>Bedrooms</span><select name="beds">
    <option value="">Any beds</option>
    ${[1,2,3,4,5].map(n => `<option value="${n}">${n}+ beds</option>`).join("")}
  </select></label>
  <label><span>Bathrooms</span><select name="baths">
    <option value="">Any baths</option>
    ${[1,2,3,4].map(n => `<option value="${n}">${n}+ baths</option>`).join("")}
  </select></label>`;

function homeCard(home) {
  return `<li class="feed-home">
    <button class="open-home" data-home="${home.id}">
      <img src="../assets/home-${home.id}.webp" alt="${home.title}" loading="lazy" width="1086" height="716">
      <span class="caption">
        <span class="neighborhood">${home.area}, CA</span>
        <span class="price">${money(home.price)}</span>
        <span class="specs">${facts(home)}</span>
      </span>
      <span class="view-details">View details ${icon("out")}</span>
    </button>
    ${favorite(home)}
  </li>`;
}

let matches = [];
let cursor = 0;

function appendHomes() {
  const batch = [];
  // A small result set should fit on one page without repeating the same card.
  const count = Math.min(4, matches.length);
  for (let i = 0; i < count; i++) {
    batch.push(homeCard(matches[cursor]));
    cursor = (cursor + 1) % matches.length;
  }
  feed.insertAdjacentHTML("beforeend", batch.join(""));
}

function filterHomes() {
  const area = $('[name="area"]', searchFilters).value;
  const budget = Number($('[name="budget"]', searchFilters).value);
  const beds = Number($('[name="beds"]', searchFilters).value);
  const baths = Number($('[name="baths"]', searchFilters).value);
  matches = homes.filter(home =>
    ["East Bay", home.city, home.county + " County"].includes(area) &&
    (!budget || home.price <= budget) && home.beds >= beds && home.baths >= baths
  );
  const count = matches.length + (matches.length === 1 ? " home" : " homes");
  $("#result-count").textContent = count;
  $("#see-count").textContent = matches.length ? "See " + count : "See results";
  $("#no-results").hidden = matches.length > 0;
  more.hidden = matches.length <= 4;
  cursor = 0;
  feed.replaceChildren();
  appendHomes();
}

for (const group of [searchFilters, stickyFilters]) {
  group.innerHTML = fields;
  group.onchange = event => {
    const select = event.target;
    const other = group === searchFilters ? stickyFilters : searchFilters;
    $(`[name="${select.name}"]`, other).value = select.value;
    filterHomes();
    if (group === stickyFilters) $("#homes").scrollIntoView({behavior: "instant"});
  };
}
for (const reset of $$(".clear-search")) {
  reset.onclick = () => {
    for (const select of $$(".filters select")) select.selectedIndex = 0;
    filterHomes();
    $("#homes").scrollIntoView({behavior: "instant"});
  };
}
filterHomes();
more.onclick = appendHomes;
const autoLoad = $(".auto-load input");
const loader = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting && !more.hidden && autoLoad.checked) appendHomes();
}, { rootMargin: "0px 0px 500px" });
loader.observe(more);
autoLoad.onchange = () => {
  if (autoLoad.checked) loader.observe(more);
  else loader.unobserve(more);
};
