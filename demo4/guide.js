"use strict";

const stops = [
  {
    id: "alameda",
    life: "Start the day on the front porch. On Saturday, load up a bike basket on Park Street and ride down to the water at Crown Beach.",
    visit: "Sit on the porch for five minutes. How much of the street do you want to hear with your morning coffee?"
  },
  {
    id: "berkeley",
    life: "The last light of the day comes across the Bay, turning the stucco gold. Up the hill, Tilden’s trails lead into the shade.",
    visit: "Come back at dusk. Watch where the light falls, then try the walk home from the nearest bus stop."
  },
  {
    id: "lafayette",
    life: "A broad oak shades the lawn. You can see the branches through the living room windows, even from the far end of the sofa.",
    visit: "Walk the route from the kitchen to the patio with a dinner party in mind. Where would you set the table?"
  }
];

const stopPanel = $("#stop");
const welcome = $("#welcome");

const startTour = $("#start-tour");

function selectStop(index) {
  const stop = stops[index];
  const home = featured[index];
  const next = featured[index + 1];
  welcome.hidden = true;
  stopPanel.hidden = false;
  stopPanel.innerHTML = `
    <button class="overview"><svg class="back"><use href="#arrow"/></svg> Tour overview</button>
    <p class="kicker">${home.county} County</p>
    <h1 tabindex="-1">${home.area}</h1>
    <p>${stop.life}</p>
    <p class="visit"><strong>On your visit</strong> ${stop.visit}</p>
    <div class="stop-home">
      <button data-home="${home.id}">
        <img src="../assets/home-${home.id}.webp" alt="">
        <span>${home.title}<small>${money(home.price)} · Sample home</small>
        <b>View home ${icon("arrow")}</b></span>
      </button>
      ${favorite(home)}
    </div>
    <button class="link next-stop">${next ? "Next up, " + next.area : "Compare homes"} ${icon("arrow")}</button>`;
  $(".overview", stopPanel).onclick = showOverview;
  $(".next-stop", stopPanel).onclick = () => {
    if (next) selectStop(index + 1);
    else {
      $("#homes-heading").tabIndex = -1;
      $("#homes-heading").focus({ preventScroll: true });
      $("#homes").scrollIntoView();
    }
  };
  mapStops.forEach(pin => pin.setAttribute("aria-pressed", pin.dataset.stop === stop.id));
  $("h1", stopPanel).focus({ preventScroll: true });
  $(".paper").scrollIntoView({block: "nearest"});
}

function showOverview() {
  stopPanel.hidden = true;
  welcome.hidden = false;
  mapStops.forEach(pin => pin.setAttribute("aria-pressed", "false"));
  startTour.focus({ preventScroll: true });
  $(".paper").scrollIntoView({block: "nearest"});
}

startTour.onclick = () => selectStop(0);
mapStops.forEach(pin => {
  pin.onclick = () => selectStop(stops.findIndex(stop => stop.id === pin.dataset.stop));
});
