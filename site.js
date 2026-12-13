"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const money = value => "$" + value.toLocaleString("en-US");
const homes = [
  {
    id: "berkeley", city: "Berkeley", county: "Alameda", area: "Berkeley Hills",
    price: 1595000, beds: 3, baths: 2, size: "2,140", title: "Spanish Revival",
    description: "A tiled roof, arched windows and a bougainvillea-framed entrance give this hillside home its character. The dining room opens onto a sheltered courtyard."
  },
  {
    id: "lafayette", city: "Lafayette", county: "Contra Costa", area: "Lafayette",
    price: 2145000, beds: 4, baths: 3, size: "2,810", title: "Oak Grove Modern",
    description: "A spreading oak shades the lawn of this single-story home. Cedar beams and a stone fireplace anchor a living room that looks out through full-height windows."
  },
  {
    id: "alameda", city: "Alameda", county: "Alameda", area: "Alameda",
    price: 1375000, beds: 3, baths: 2.5, size: "1,925", title: "Island Victorian",
    description: "An open front porch leads into tall rooms with generous bay windows. Upstairs, three bedrooms look out over the treetops and a cottage garden."
  },
  {
    id: "oakland", city: "Oakland", county: "Alameda", area: "Rockridge",
    price: 995000, beds: 2, baths: 1, size: "1,245", title: "Garden Craftsman",
    description: "A deep front porch and original built-ins set the tone for this compact Craftsman. A sunny breakfast nook looks onto a garden of herbs and citrus."
  },
  {
    id: "walnut-creek", city: "Walnut Creek", county: "Contra Costa", area: "Walnut Creek",
    price: 1849000, beds: 4, baths: 3.5, size: "2,685", title: "Valley Farmhouse",
    description: "This contemporary farmhouse pairs a generous kitchen with a shaded patio. A separate study downstairs leaves all four upstairs bedrooms available."
  },
  {
    id: "orinda", city: "Orinda", county: "Contra Costa", area: "Orinda",
    price: 1495000, beds: 3, baths: 2, size: "2,055", title: "Hillside Retreat",
    description: "A stone path lined with grasses leads to a wood-clad hillside retreat. Wide windows frame the rolling hills from the kitchen and living room."
  },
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

];
const saved = new Set();
// Keep existing tab sessions when visitors follow a link to the old page.
const leadKey = "valerie-demo-3-leads";
const leads = restoreLeads();
const dialog = $("dialog");
const panel = $("#panel");

function restoreLeads() {
  try {
    const records = JSON.parse(sessionStorage.getItem(leadKey) || "[]");
    return records.map(record => ({ ...record, details: new Map(record.details) }));
  } catch {
    return [];
  }
}

function storeLeads() {
  try {
    const records = leads.map(lead => ({ ...lead, details: [...lead.details] }));
    if (records.length) sessionStorage.setItem(leadKey, JSON.stringify(records));
    else sessionStorage.removeItem(leadKey);
  } catch {
    // The in-memory inbox still works when browser storage is unavailable.
  }
}

function setMenu(open) {
  $(".menu").setAttribute("aria-expanded", open);
  $(".menu").setAttribute("aria-label", open ? "Close menu" : "Open menu");
  $(".menu use").setAttribute("href", open ? "#close" : "#menu");
  $("nav").classList.toggle("open", open);
}
$(".menu").onclick = () => {
  setMenu(!$("nav.open"));
  $("nav.open a")?.focus();
};
document.addEventListener("click", e => {
  if ($("nav.open") && !e.target.closest(".menu")) setMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && $("nav.open")) {
    setMenu(false);
    $(".menu").focus();
  }
});
$("header").addEventListener("focusout", e => {
  if ($("nav.open") && e.relatedTarget && !$("header").contains(e.relatedTarget)) setMenu(false);
});

function show(content, view) {
  panel.onkeydown = null;
  dialog.className = view;
  panel.innerHTML = content;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  const heading = $("#dialog-title");
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
$(".dismiss").onclick = () => dialog.close();
dialog.onclick = e => {
  if (e.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  }
};

function favorite(home) {
  const active = saved.has(home);
  return `<button class="favorite" aria-pressed="${active}" aria-label="Save ${home.title}" data-save="${home.id}">${icon("heart")}</button>`;
}
const facts = home => `${home.beds} beds &nbsp; · &nbsp; ${home.baths} baths &nbsp; · &nbsp; ${home.size} sq ft`;

function listing(home) {
  return `<article class="home">
    <button class="listing" data-home="${home.id}">
      <span class="picture"><img src="${home.photos[0].src}" loading="lazy" alt="${home.title}"></span>
      <span class="price">${money(home.price)}</span>
      <span class="city">${home.area}, CA</span>
      <span class="facts">${facts(home)}</span>
    </button>
    ${favorite(home)}
  </article>`;
}

function showHome(home, fromSaved, index = 0) {
  const photo = home.photos[index];
  show(`<div class="detail-image">
      <img src="${photo.src}" alt="${photo.alt}">
      ${favorite(home)}
      <div class="photo-controls" role="group" aria-label="Property photos">
        <button aria-label="Previous photo" data-direction="-1">${icon("arrow")}</button>
        <span role="status">${index + 1} / ${home.photos.length}</span>
        <button aria-label="Next photo" data-direction="1">${icon("arrow")}</button>
      </div>
    </div>
    <div class="content">
      <p class="kicker">Sample home · ${home.area}</p>
      <h2 id="dialog-title">${home.title}</h2>
      <p class="price">${money(home.price)}</p>
      <p class="facts">${facts(home)}</p>
      <p class="description">${home.description}</p>
      <div class="actions">
        <button class="button primary" data-info="${home.id}">Send me more details ${icon("arrow")}</button>
        <button class="link" data-tour="${home.id}">Request a tour ${icon("arrow")}</button>
        ${fromSaved ? '<button class="link" data-action="saved">Back to saved</button>' : ""}
      </div>
    </div>`, "detail");
  const image = $(".detail-image img", panel);
  function stepPhoto(direction) {
    index = (index + direction + home.photos.length) % home.photos.length;
    const next = home.photos[index];
    image.src = next.src;
    image.alt = next.alt;
    $(".photo-controls span", panel).textContent = `${index + 1} / ${home.photos.length}`;
  }
  for (const button of $$(".photo-controls button", panel)) {
    button.onclick = () => stepPhoto(Number(button.dataset.direction));
  }
  panel.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") stepPhoto(-1);
    if (event.key === "ArrowRight") stepPhoto(1);
  };
}

function showSaved() {
  show(`<div class="content">
    <p class="kicker">Your shortlist</p>
    <h2 id="dialog-title">Saved homes</h2>
    ${saved.size ? `<div class="shortlist">${[...saved].map(listing).join("")}</div>
      <button class="button primary" data-inquiry="buyer">Share with Valerie ${icon("arrow")}</button>` :
      `<p class="description">Tap the heart on a sample home to keep it here while you explore.</p>
       <a href="#homes" class="button primary" data-action="browse">Explore homes ${icon("arrow")}</a>`}
  </div>`, "favorites");
}

function toggleSaved(home, button) {
  if (saved.has(home)) saved.delete(home);
  else saved.add(home);
  const count = $(".saved span");
  count.textContent = saved.size;
  count.hidden = !saved.size;
  $$("[data-save]").filter(b => b.dataset.save === home.id)
    .forEach(b => b.setAttribute("aria-pressed", saved.has(home)));
  if (dialog.open && dialog.classList.contains("favorites")) {
    const index = $$(".favorite", panel).indexOf(button);
    showSaved();
    const buttons = $$(".favorite", panel);
    buttons[Math.min(index, buttons.length - 1)]?.focus();
  }
  $("#notice").textContent = home.title + (saved.has(home) ? " saved" : " removed");
}

const inquiries = {
  buyer: { title: "Find your home", source: "Home search", action: "Save my search", task: "Review matching homes and set up a search alert." },
  seller: { title: "What’s my home worth?", source: "Home valuation", action: "Request a valuation", task: "Prepare comparable sales and arrange a valuation call." },
  info: { title: "Request home details", source: "Property inquiry", action: "Send me more details", task: "Send property details and answer the buyer’s questions." },
  tour: { title: "Request a tour", source: "Property tour", action: "Request a tour", task: "Check availability and confirm a tour time." },
  talk: { title: "Let’s talk", source: "Contact form", action: "Send inquiry", task: "Review the message and arrange an introductory call." }
};
const options = values => values.map(v => `<option>${v}</option>`).join("");

function inquiryFields(type, home) {
  if (type === "tour" || type === "info") {
    const property = `<div class="selected-home"><img src="${home.photos[0].src}" alt="">
      <span><strong>${home.title}</strong><br>${home.area} · ${money(home.price)}</span></div>`;
    if (type === "info") return `${property}<label>Questions for Valerie (optional)<textarea name="question" rows="2" maxlength="600"></textarea></label>`;
    return `${property}<label>Best time to visit<select name="time">${options(["Weekends", "Weekday mornings", "Weekday afternoons", "Flexible"])}</select></label>`;
  }
  if (type === "talk") return `<label>I’m interested in<select name="intent">${options(["Buying", "Selling", "Buying and selling"])}</select></label>
      <label>What’s on your mind?<textarea name="note" rows="3" required maxlength="600" placeholder="Tell Valerie about your plans"></textarea></label>`;
  const timing = `<label>When do you plan to ${type === "buyer" ? "buy" : "sell"}?<select name="time">${options(["Just exploring", "Within 3 months", "3–6 months", "6–12 months", "In a year or more"])}</select></label>`;
  if (type === "seller") {
    return `<label>Property address<input name="address" required maxlength="130" placeholder="Street, city, ZIP code"></label>${timing}`;
  }
  return `<p class="saved-criteria"></p>${timing}`;
}

function showInquiry(type, home) {
  const request = inquiries[type];
  show(`<div class="content">
    <p class="kicker">Valerie Leuba</p>
    <h2 id="dialog-title">${request.title}</h2>
    <div class="demo-note"><span>Demo only. Nothing is sent.</span><button id="example">Use sample details</button></div>
    <form autocomplete="off">
      ${inquiryFields(type, home)}
      <div class="fields">
        <label>Full name<input name="contact" placeholder="Alex Morgan" required maxlength="80"></label>
        <label>Email<input type="email" name="email" placeholder="alex@example.com" required maxlength="160"></label>
      </div>
      ${saved.size && type !== "seller" ? `<label class="include"><input type="checkbox" name="include" checked>Include my saved homes (${saved.size})</label>` : ""}
      <button class="button primary" type="submit">${request.action} ${icon("arrow")}</button>
    </form>
    <button class="quiet" data-action="crm">View Sierra CRM demo ${icon("out")}</button>
  </div>`, "inquiry");
  const form = $("form", panel);
  const fields = form.elements;
  const search = type === "buyer" && $("#search .filters");
  if (search) {
    $(".saved-criteria", panel).textContent = $$("select", search).map(select => select.selectedOptions[0].text).join(" · ");
  }
  $("#example").onclick = () => {
    fields.contact.value = type === "seller" ? "Jamie Chen" : "Alex Morgan";
    fields.email.value = type === "seller" ? "jamie@example.com" : "alex@example.com";
    if (fields.address) fields.address.value = "123 Sample Lane, Lafayette, CA 94549";
    if (fields.note) fields.note.value = "Could we talk about finding a home with a garden near the Bay?";
    if (fields.time) fields.time.selectedIndex = 1;
    form.dispatchEvent(new Event("input"));
  };
  form.oninput = () => {
    for (const field of $$("input[required], textarea[required]", form)) field.setCustomValidity("");
  };
  form.onsubmit = e => {
    e.preventDefault();
    for (const field of $$("input[required], textarea[required]", form)) {
      if (!field.value.trim()) {
        field.setCustomValidity("Please enter a value.");
        field.reportValidity();
        return;
      }
    }
    const data = Object.fromEntries(new FormData(form));
    if (search) {
      for (const select of $$("select", search)) data[select.name] = select.value;
    }
    recordInquiry(type, home, data);
    showConfirmation(type);
  };
}

function savedHomesSummary() {
  return [...saved].map(home => home.title).join("\n");
}

function addLead({name, email, intent, source, task, details}) {
  const lead = {
    name, email, intent, source, task, details, done: false,
    created: new Date().toLocaleTimeString("en-US", {hour: "numeric", minute: "2-digit"})
  };
  leads.unshift(lead);
  storeLeads();
  return lead;
}

function recordInquiry(type, home, data) {
  const request = inquiries[type];
  const details = new Map();
  if (home) details.set("Property", `${home.title} · ${home.area} · ${money(home.price)}`);
  if (data.address) details.set("Property", data.address);
  if (data.area) {
    details.set("Location", data.area);
    details.set("Max price", data.budget ? money(Number(data.budget)) : "Any price");
  }
  if (data.beds) details.set("Bedrooms", data.beds + "+");
  if (data.baths) details.set("Bathrooms", data.baths + "+");
  if (data.question?.trim()) details.set("Question", data.question.trim());
  if (data.time) details.set(home ? "Tour preference" : "Timeline", data.time);
  if (data.note) details.set("Message", data.note);
  if (data.include) details.set("Saved homes", savedHomesSummary());
  addLead({
    name: data.contact.trim(), email: data.email, details,
    intent: data.intent || (type === "seller" ? "Selling" : "Buying"),
    source: request.source, task: request.task
  });
}

function showConfirmation(type) {
  const next = {
    buyer: "Valerie would review your criteria and set up personalized listing alerts.",
    seller: "Valerie would compare similar sales nearby and get in touch to discuss your home.",
    info: "Valerie would send you the property details and answer your questions.",
    tour: "Valerie would check the showing schedule and reach out to confirm a time.",
    talk: "Valerie would review your message and follow up by email."
  };
  show(`<div class="content">
    <span class="success">${icon("check")}</span>
    <p class="kicker">Demo complete</p>
    <h2 id="dialog-title">See what Valerie sees</h2>
    <p class="description">${next[type]}</p>
    <p class="description">Your inquiry is now in the simulated Sierra Interactive inbox. Nothing was sent.</p>
    <button class="button primary" data-action="crm">View lead in CRM ${icon("arrow")}</button>
    <button class="quiet" data-action="close">Back to the website</button>
  </div>`, "confirmation");
}

function showCRM(index = 0) {
  const lead = leads[index];
  show(`<div class="content">
    <p class="kicker">Sierra Interactive · Demo</p>
    <h2 id="dialog-title">Valerie’s lead inbox</h2>
    <p class="description">Simulated CRM. Leads stay in this tab. No messages are sent.</p>
    ${lead ? `
      <div class="inbox">
        <div class="requests" aria-label="Inquiries"></div>
        <div class="record">
          <span class="stage" aria-live="polite"></span>
          <h3></h3><p class="email"></p>
          <dl></dl>
          <div class="task"><strong>Next step</strong><p></p>
            <label class="include"><input type="checkbox"> Follow-up complete</label>
          </div>
        </div>
      </div>
      <button class="quiet" id="clear">Clear demo leads</button>` :
      `<p class="empty">Try a sample inquiry to see how it reaches Valerie.</p>
      <div class="actions">
        <button class="button primary" data-inquiry="buyer">Try buying ${icon("arrow")}</button>
        <button class="button secondary" data-inquiry="seller">Try selling ${icon("arrow")}</button>
      </div>`}
  </div>`, "crm");
  if (!lead) return;

  // Render all values supplied by visitors as plain text.
  leads.forEach((item, i) => {
    const button = document.createElement("button");
    button.setAttribute("aria-pressed", i === index);
    button.textContent = item.name;
    const context = document.createElement("small");
    context.textContent = item.source + " · " + item.created;
    button.append(context);
    button.onclick = () => {
      showCRM(i);
      const selected = $('.requests [aria-pressed="true"]');
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: "nearest", inline: "nearest" });
    };
    $(".requests").append(button);
  });

  $(".record h3").textContent = lead.name;
  $(".email").textContent = lead.email;
  const rows = [
    ["Source", "Website · " + lead.source], ["Assigned to", "Valerie Leuba"],
    ["Interest", lead.intent], ...lead.details
  ];
  for (const [label, value] of rows) {
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    term.textContent = label;
    description.textContent = value;
    $(".record dl").append(term, description);
  }
  $(".task p").textContent = lead.task;
  const task = $(".task input");
  task.checked = lead.done;
  function setStage() {
    lead.done = task.checked;
    $(".stage").textContent = lead.done ? "Followed up" : "New lead";
  }
  setStage();
  task.onchange = () => {
    setStage();
    storeLeads();
  };
  $("#clear").onclick = () => {
    leads.length = 0;
    storeLeads();
    showCRM();
  };
}

document.addEventListener("click", event => {
  const button = event.target.closest("button, a");
  if (!button) return;
  const { action, save, home, tour, info, inquiry } = button.dataset;
  const property = homes.find(item => item.id === (save || home || tour || info));
  if (save) toggleSaved(property, button);
  if (home) showHome(property, dialog.open && dialog.classList.contains("favorites"), Number(button.dataset.photo || 0));
  if (info) showInquiry("info", property);
  if (tour) showInquiry("tour", property);
  if (inquiry) showInquiry(inquiry);
  if (action === "saved") showSaved();
  if (action === "crm") showCRM();
  if (action === "browse" || action === "close") dialog.close();
});

if (location.hash === "#crm") showCRM();
