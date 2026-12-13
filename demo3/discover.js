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

// Each caption is followed by the four alternate views in display order.
const galleries = {
  "berkeley": [
    "A Berkeley Hills retreat with the Bay on the horizon.",
    "Vaulted living room with a view of the Bay", "Oak kitchen with hand-painted tile",
    "Dining room opening onto the courtyard", "Bougainvillea and a terrace overlooking the Bay"
  ],
  "lafayette": [
    "Dinner outside under a sprawling Lafayette oak.",
    "Living room with a stone fireplace", "Walnut kitchen with a stone island",
    "Bedroom looking out onto the garden", "An outdoor table under the oak"
  ],
  "alameda": [
    "Morning coffee on a shaded Alameda porch.",
    "Victorian parlor with a bay window", "Blue kitchen with a marble island",
    "Upstairs bedroom in the treetops", "Wicker chairs on the front porch"
  ],
  "oakland": [
    "A sunny breakfast nook overlooking the herb garden.",
    "Brick hearth with oak built-ins", "Kitchen with a window seat",
    "Bedroom with oak window frames", "Raised herb beds behind the bungalow"
  ],
  "walnut-creek": [
    "A kitchen island big enough for the whole family.",
    "Living room opening onto the patio", "Kitchen with a long oak island",
    "Upstairs office beneath a peaked ceiling", "Covered patio facing the lawn"
  ],
  "orinda": [
    "A front-row seat to the changing light on the hills.",
    "Corner living room with valley views", "Wood kitchen with a picture window",
    "Bedroom with a view into the trees", "Rear deck above the valley"
  ],
  "richmond": [
    "California poppies all the way to the front door.",
    "Living room looking out to the garden", "Sage kitchen with patterned tile",
    "Bedroom with a woven shade", "Terrace beside the garden"
  ],
  "emeryville": [
    "Two stories of windows framing the Bay.",
    "Brick loft with stairs to the mezzanine", "Kitchen with a stone island",
    "Open sleeping loft", "Desk overlooking the water"
  ],
  "waterfront": [
    "Watch the city lights come on across the water.",
    "Living room opening onto the deck", "Kitchen with a water view",
    "Upstairs bedroom at sunset", "Waterfront dining with the skyline beyond"
  ],
  "redwoods": [
    "Fall asleep beneath the redwood canopy.",
    "A-frame living room with a fireplace", "Timber kitchen beneath the sloping roof",
    "Sleeping loft with a triangular window", "Deck in the redwoods"
  ],
  "courtyard": [
    "An olive tree shades the far end of the pool.",
    "Living room looking onto the pool", "Kitchen overlooking the courtyard",
    "Main bedroom facing the pool", "Pool and dining terrace beneath an olive tree"
  ],
  "north-berkeley": [
    "A library for quiet mornings, a long table for Sunday dinner.",
    "Library just off the porch", "Long dining room with oak paneling",
    "Upstairs bedroom with leafy views", "The shaded front porch"
  ]
};

for (const home of homes) {
  const [caption, ...views] = galleries[home.id];
  home.caption = caption;
  home.photos = [
    { src: `../assets/home-${home.id}.webp`, alt: `${home.title} in ${home.area}` },
    ...views.map((alt, index) => {
      const base = `gallery/${home.id}-${index + 1}`;
      return { src: base + ".webp", thumb: base + "-small.webp", alt };
    })
  ];
}

function previewLabel(photo) {
  return "Preview photo — " + photo.alt;
}

function homeCard(home) {
  return `<li class="feed-home">
    <button class="open-home" data-home="${home.id}" data-photo="0" aria-label="View details for ${home.title} in ${home.area}">
      <img src="${home.photos[0].src}" alt="${home.photos[0].alt}" loading="lazy" width="1086" height="716">
      <span class="view-details">View details ${icon("out")}</span>
    </button>
    <div class="caption">
      <span class="neighborhood">${home.area}, CA</span>
      <div class="price-window">
        <button class="price-flip" aria-pressed="false" aria-label="${money(home.price)}. Show home highlight" aria-description="${home.caption}">
          <span class="price">${money(home.price)}</span>
          <em class="highlight">${home.caption}</em>
        </button>
      </div>
      <span class="specs">${facts(home)}</span>
    </div>
    <div class="photo-rail" role="group" aria-label="More photos of ${home.title}">
      ${home.photos.slice(1).map((photo, i) => `
        <button data-preview="${i + 1}" aria-label="${previewLabel(photo)}">
          <img src="${photo.thumb}" alt="" loading="lazy" width="240" height="160">
        </button>`).join("")}
    </div>
    ${favorite(home)}
  </li>`;
}

feed.addEventListener("keydown", event => {
  const rail = event.target.closest(".photo-rail");
  if (!rail || !["ArrowDown", "ArrowUp"].includes(event.key)) return;
  event.preventDefault();
  const buttons = $$("button", rail);
  const step = event.key === "ArrowDown" ? 1 : -1;
  buttons[(buttons.indexOf(event.target) + step + buttons.length) % buttons.length].focus();
});

// Keep each feed card independent when a home repeats further down the page.
feed.addEventListener("click", event => {
  const flip = event.target.closest(".price-flip");
  if (flip) flip.setAttribute("aria-pressed", flip.getAttribute("aria-pressed") !== "true");

  const preview = event.target.closest("[data-preview]");
  if (!preview) return;
  const card = preview.closest(".feed-home");
  const main = $(".open-home", card);
  const home = homes.find(item => item.id === main.dataset.home);
  const slot = Number(preview.dataset.preview);
  const previous = Number(main.dataset.photo);
  const selected = previous === slot ? 0 : slot;
  main.dataset.photo = selected;
  const photo = home.photos[selected];
  const image = $("img", main);
  image.src = photo.src;
  image.alt = photo.alt;
  $("#notice").textContent = photo.alt;
  // The original takes the selected view's slot, so it is always one tap away.
  for (const button of $$("[data-preview]", card)) {
    const index = Number(button.dataset.preview);
    if (index !== selected && index !== previous) continue;
    const next = home.photos[index === selected ? 0 : index];
    $("img", button).src = next.thumb || next.src;
    button.setAttribute("aria-label", previewLabel(next));
  }
});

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
