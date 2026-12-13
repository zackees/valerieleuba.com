"use strict";

const handoff = "Valerie is with a client right now. I’m her virtual assistant. Do you have a question about a specific home, or would you like help with next steps, like arranging a tour or making an offer?";
let conversation;
let connectionTimer;

const launcher = $(".chat-launch");
function updateLauncher() {
  const fourth = feed.children[3];
  const edge = fourth && fourth.getBoundingClientRect().bottom <= window.innerHeight;
  launcher.classList.toggle("edge", Boolean(edge));
  launcher.classList.toggle("compact", !edge && window.scrollY > 80);
}
window.addEventListener("scroll", updateLauncher, { passive: true });
window.addEventListener("resize", updateLauncher);
document.addEventListener("change", updateLauncher);
updateLauncher();
new IntersectionObserver(([entry]) => {
  launcher.hidden = entry.isIntersecting;
}).observe($(".message-now"));

function replyFor(text) {
  const home = homes.find(item => text.toLowerCase().includes(item.title.toLowerCase()));
  if (home) return `${home.title} in ${home.area} is listed here at ${money(home.price)}. ${home.description}`;
  if (/sell|valuation|worth/i.test(text)) {
    return "Start with the address, the improvements you’ve made and your moving timeline. Valerie can then review similar sales with you.";
  }
  if (/next|visit|tour|offer|buy|viewing/i.test(text)) {
    return "Open the home you like and choose “Request a tour” to share your availability. If you’d like to review the property first, choose “Send me more details” and include your questions.";
  }
  if (/specific|house|home|listing/i.test(text)) {
    const example = [...saved][0] || homes[0];
    return `Which home caught your eye? Type the listing title, such as “${example.title}”, and I can pull up its details.`;
  }
  return conversation.lead
    ? "I’ve added that question to your follow-up with Valerie."
    : "I’ve added your question to the conversation. Leave your name and email if you’d like Valerie to follow up personally.";
}

function openMessages(fresh = false) {
  clearTimeout(connectionTimer);
  if (conversation?.lead && !leads.includes(conversation.lead)) conversation = null;
  if (!conversation || fresh) {
    const lead = !fresh && leads.find(item => item.source === "Chat" && item.messages);
    conversation = {
      lead, messages: lead ? lead.messages : [], ready: Boolean(lead?.connected),
      deadline: Date.now() + 10000
    };
  }
  const chat = conversation;
  show(`<div class="messenger">
    <div class="message-heading">
      <img src="assets/valerie.webp" alt="">
      <div><h2 id="dialog-title">Valerie Leuba</h2><p class="message-status" role="status"></p></div>
    </div>
    <div class="thread">
      <p class="demo-label">Demo chat · Messages stay in this tab</p>
      <div class="transcript" role="log" aria-label="Conversation"></div>
      <div class="prompts" hidden>
        <button>Ask about a home</button>
        <button>Next steps</button>
      </div>
      <form class="contact-card" autocomplete="off" hidden>
        <strong>How can Valerie follow up?</strong>
        <label>First name<input name="firstName" required maxlength="70"></label>
        <label>Email<input type="email" name="email" required maxlength="160"></label>
        <div><button type="button" class="sample">Use sample details</button>
          <button class="save-contact">Save contact</button></div>
      </form>
    </div>
    <div class="message-tools">
      <button class="lead-link"></button>
      <button class="restart">New chat</button>
    </div>
    <form class="composer" autocomplete="off">
      <input aria-label="Message for Valerie" name="message" placeholder="Write a message…" required maxlength="600">
      <button type="submit">Send</button>
    </form>
  </div>`, "message-pane");
  const status = $(".message-status", panel);
  const transcript = $(".transcript", panel);
  const thread = $(".thread", panel);
  const prompts = $(".prompts", panel);
  const contact = $(".contact-card", panel);
  const leadLink = $(".lead-link", panel);
  const composer = $(".composer", panel);

  function display(entry) {
    const bubble = document.createElement("p");
    bubble.className = entry.from;
    bubble.textContent = entry.text;
    transcript.append(bubble);
  }

  function addMessage(from, text) {
    const entry = { from, text };
    chat.messages.push(entry);
    display(entry);
    if (chat.lead) {
      if (from === "visitor") {
        chat.lead.done = false;
        chat.lead.details.set("Messages", visitorMessages());
      }
      chat.lead.connected = chat.ready;
      storeLeads();
    }
    thread.scrollTop = thread.scrollHeight;
  }

  function visitorMessages() {
    return chat.messages.filter(item => item.from === "visitor").map(item => item.text).join("\n");
  }

  function showContact() {
    contact.hidden = false;
    leadLink.textContent = "Hide contact form";
    thread.scrollTop = thread.scrollHeight;
  }

  function updateContactLink() {
    leadLink.textContent = chat.lead ? "View lead in CRM" : "Add contact details";
    leadLink.onclick = () => {
      if (chat.lead) showCRM(leads.indexOf(chat.lead));
      else if (!contact.hidden) {
        contact.hidden = true;
        leadLink.textContent = "Add contact details";
      } else {
        showContact();
        contact.elements.firstName.focus();
      }
    };
  }

  function send(text) {
    if (!text) return;
    const firstMessage = !visitorMessages();
    prompts.hidden = true;
    addMessage("visitor", text);
    if (chat.ready) addMessage("assistant", replyFor(text));
    if (firstMessage && !chat.lead) showContact();
  }

  function introduceAssistant() {
    status.textContent = "Virtual assistant";
    $(".waiting", panel)?.remove();
    const connecting = !chat.ready;
    if (connecting) {
      chat.ready = true;
      const lastQuestion = chat.messages.findLast(entry => entry.from === "visitor");
      addMessage("assistant", handoff);
      if (lastQuestion) addMessage("assistant", replyFor(lastQuestion.text));
    }
    prompts.hidden = chat.messages.at(-1)?.text !== handoff;
    if (contact.contains(document.activeElement)) return;
    thread.scrollTop = thread.scrollHeight;
    if (connecting) {
      const welcome = $(".assistant", transcript);
      welcome.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }

  chat.messages.forEach(display);
  updateContactLink();
  if (!chat.lead && visitorMessages()) showContact();
  if (chat.ready || Date.now() >= chat.deadline) introduceAssistant();
  else {
    status.innerHTML = '<span class="spinner" aria-hidden="true"></span> Trying to reach Valerie…';
    if (!chat.messages.length) display({from: "assistant waiting", text: "Feel free to send your question while I connect you."});
    connectionTimer = setTimeout(introduceAssistant, chat.deadline - Date.now());
  }

  composer.onsubmit = event => {
    event.preventDefault();
    const input = composer.elements.message;
    send(input.value.trim());
    input.value = "";
    input.focus();
  };
  for (const button of $$("button", prompts)) button.onclick = () => send(button.textContent);
  $(".restart", panel).onclick = () => openMessages(true);
  $(".sample", contact).onclick = () => {
    contact.elements.firstName.value = "Alex";
    contact.elements.email.value = "alex@example.com";
  };
  contact.onsubmit = event => {
    event.preventDefault();
    const name = contact.elements.firstName.value.trim();
    if (!name) {
      contact.elements.firstName.value = "";
      contact.reportValidity();
      return;
    }
    const details = new Map();
    if (visitorMessages()) details.set("Messages", visitorMessages());
    if (saved.size) details.set("Saved homes", savedHomesSummary());
    chat.lead = addLead({
      name, email: contact.elements.email.value, details, intent: "Website conversation",
      source: "Chat", task: "Review the conversation and follow up by email."
    });
    chat.lead.messages = chat.messages;
    contact.hidden = true;
    updateContactLink();
    addMessage("receipt", "Contact saved in the demo inbox.");
  };
}

dialog.addEventListener("close", () => clearTimeout(connectionTimer));
for (const button of $$("[data-message]")) button.onclick = () => openMessages();
