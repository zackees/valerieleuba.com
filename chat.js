"use strict";

// This guided chat uses the same local lead inbox as the inquiry forms.
const chatButton = document.createElement("button");
chatButton.type = "button";
chatButton.className = "chat-launch";
chatButton.setAttribute("aria-haspopup", "dialog");
chatButton.innerHTML = `
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M21 11.5a9 9 0 0 1-9 9c-1.7 0-3.2-.4-4.5-1L3 21l1.4-4.8a9 9 0 1 1 16.6-4.7Z"/>
    <path d="M8 12h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.5"/>
  </svg>
  <span>Chat with me now</span>`;
chatButton.setAttribute("aria-label", "Chat with me now");
const mapTour = $("#map");
const openingSection = mapTour || $(".day");
openingSection.append(chatButton);

// Keep the button over the artwork when it fits, then tuck it beside the listings.
function placeChat() {
  const bottom = openingSection.getBoundingClientRect().bottom;
  const compact = bottom < window.innerHeight / 2;
  chatButton.classList.toggle("compact", compact);
  chatButton.classList.toggle("on-map", mapTour && !compact && bottom <= window.innerHeight);
}
placeChat();
window.addEventListener("scroll", placeChat, {passive: true});
window.addEventListener("resize", placeChat);
new ResizeObserver(placeChat).observe(openingSection);

const chatHeader = `<div class="chat-head">
  <h2 id="dialog-title">Chat with Valerie</h2>
  <p>Guided demo · Use sample details</p>
</div>`;

chatButton.onclick = () => {
  const current = leads.find(lead => lead.source === "Chat");
  if (current) openConversation(current);
  else startChat();
};

function startChat() {
  show(`${chatHeader}
    <div class="chat-body">
      <p class="bubble">Hi there! What kind of move are you thinking about?</p>
      <form autocomplete="off">
        <fieldset>
          <legend>I'm interested in</legend>
          ${["Buying", "Selling", "Both"].map((intent, index) => `
            <label><input type="radio" name="intent" value="${intent}" ${index === 0 ? "checked" : ""}><span>${intent}</span></label>
          `).join("")}
        </fieldset>
        <label>First name<input name="firstName" required maxlength="70" placeholder="Alex"></label>
        <label>Email for follow-up<input type="email" name="email" required maxlength="160" placeholder="alex@example.com"></label>
        ${saved.size ? `<label class="include"><input type="checkbox" name="include" checked>Include my saved homes (${saved.size})</label>` : ""}
        <button type="button" class="sample">Use sample details</button>
        <button type="submit" class="button primary">Start chat ${icon("arrow")}</button>
        <p class="chat-status">Creates a lead in this tab’s demo inbox. Nothing is sent.</p>
      </form>
    </div>`, "chat");

  const form = $("form", panel);
  const { firstName, email } = form.elements;
  firstName.oninput = () => firstName.setCustomValidity("");
  $(".sample", panel).onclick = () => {
    firstName.value = "Alex";
    firstName.setCustomValidity("");
    email.value = "alex@example.com";
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (!firstName.value.trim()) {
      firstName.setCustomValidity("Enter a first name.");
      firstName.reportValidity();
      return;
    }
    const data = new FormData(form);
    const details = new Map();
    const activeStop = $(".marker[aria-pressed=true]");
    if (activeStop) details.set("Map stop", activeStop.textContent.trim());
    if (data.has("include")) details.set("Saved homes", savedHomesSummary());
    const intent = data.get("intent");
    const tasks = {
      Buying: "Follow up about their ideal home and arrange a tour.",
      Selling: "Arrange a walkthrough and discuss what makes their home special.",
      Both: "Map out the timing of their sale and next purchase."
    };
    // Capture the contact before the visitor answers any follow-up questions.
    const lead = addLead({
      name: firstName.value.trim(), email: email.value, source: "Chat",
      intent: intent === "Both" ? "Buying and selling" : intent, task: tasks[intent], details
    });
    openConversation(lead);
  };
}

function openConversation(lead) {
  show(`${chatHeader}
    <div class="chat-body">
      <div class="chat-log" role="log" aria-label="Chat history"></div>
      <form autocomplete="off">
        <label>Message for Valerie
          <textarea name="message" required rows="2" maxlength="600" placeholder="Type a message…"></textarea>
        </label>
        <button class="button primary" type="submit">Send in demo ${icon("arrow")}</button>
      </form>
      <p class="chat-status" role="status">Lead saved in this tab’s demo inbox.</p>
      <div class="chat-tools">
        <button class="view-chat-lead">View lead in CRM</button>
        <button class="new-chat">New chat</button>
      </div>
    </div>`, "chat");

  const log = $(".chat-log", panel);
  const form = $("form", panel);
  const message = form.elements.message;
  const opening = {
    Buying: "What’s the first thing you’d show a friend around your new home?",
    Selling: "What will you miss most about your home?",
    "Buying and selling": "What’s one thing you love about your home that you’d like to find in the next one?"
  };
  const questions = [
    `Hi ${lead.name}! ${opening[lead.intent]}`,
    "When would you like to make your move?",
    "What’s a good time for Valerie to follow up?",
    "Thanks! You can add any other details here."
  ];
  const labels = ["Home priorities", "Timeline", "Best time to reach out"];
  function bubble(text, visitor = false) {
    const line = document.createElement("p");
    line.className = visitor ? "bubble visitor" : "bubble";
    line.textContent = text;
    log.append(line);
    log.scrollTop = log.scrollHeight;
  }

  let step = 0;
  bubble(questions[0]);
  for (const label of labels) {
    if (!lead.details.has(label)) break;
    bubble(lead.details.get(label), true);
    step += 1;
    bubble(questions[step]);
  }
  if (lead.details.has("Additional notes")) bubble(lead.details.get("Additional notes"), true);

  message.oninput = () => message.setCustomValidity("");
  form.onsubmit = event => {
    event.preventDefault();
    const text = message.value.trim();
    if (!text) {
      message.setCustomValidity("Enter a message.");
      message.reportValidity();
      return;
    }
    bubble(text, true);
    if (step < labels.length) {
      lead.details.set(labels[step], text);
      step += 1;
      bubble(questions[step]);
    } else {
      const previous = lead.details.get("Additional notes");
      lead.details.set("Additional notes", previous ? `${previous}\n${text}` : text);
    }
    // New information reopens a completed follow-up.
    lead.done = false;
    storeLeads();
    $(".chat-status", panel).textContent = "Message added to your demo lead.";
    form.reset();
    message.focus();
  };
  $(".view-chat-lead", panel).onclick = () => showCRM(leads.indexOf(lead));
  $(".new-chat", panel).onclick = startChat;
}
