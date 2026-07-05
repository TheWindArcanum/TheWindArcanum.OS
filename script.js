function updateTime() {
    var currentTime = new Date().toLocaleString();
    var timeText = document.querySelector("#timeElement");
    timeText.innerHTML = currentTime;
}
updateTime(); // Call it once immediately to set the initial time


setInterval(updateTime, 1000);

// Grab every button that has a data-section attribute
const navButtons = document.querySelectorAll('button[data-section]');

// Grab every card
const cards = document.querySelectorAll('.card');

// Keeps track of how many cards have been opened so far, so each new
// one can be nudged slightly further from center — otherwise every
// card would appear perfectly stacked on top of the last one.
let openCount = 0;

function openCard(card) {
  card.classList.remove('hidden');

  // Only nudge a card the FIRST time it's opened. Once a card has been
  // dragged or already positioned, dataset.positioned is set, so we
  // leave it wherever the user last put it.
  if (!card.dataset.positioned) {
    const offset = openCount * 30; // 30px further out per card opened
    card.style.transform = `translate(calc(-50% + ${offset}px), calc(-50% + ${offset}px))`;
    card.dataset.positioned = 'true';
    openCount++;
  }
}

navButtons.forEach(button => {
  button.addEventListener('click', () => {
    // Clicking a nav button now only OPENS its own card.
    // It no longer hides the others — that's what the × buttons are for.
    const targetId = button.getAttribute('data-section');
    const card = document.getElementById(targetId);
    openCard(card);
    button.classList.add('active');
  });
});

// ---------- CLOSE BUTTONS ----------
document.querySelectorAll('.close-btn').forEach(closeBtn => {
  closeBtn.addEventListener('click', () => {
    // .closest('.card') walks up from the × button to find its parent card
    const card = closeBtn.closest('.card');
    card.classList.add('hidden');

    // Un-highlight the matching nav button, if it has one
    const matchingButton = document.querySelector(`button[data-section="${card.id}"]`);
    if (matchingButton) matchingButton.classList.remove('active');
  });
});


// ---------- DRAGGING ----------
// How this works, step by step:
// 1. mousedown on a card: remember which card we're dragging, and
//    remember the offset between where you clicked and the card's
//    top-left corner (so it doesn't "jump" to snap its corner to your cursor).
// 2. mousemove anywhere on the page: if a card is being dragged, move it
//    to follow the mouse, keeping that same offset.
// 3. mouseup anywhere on the page: stop dragging.

let activeCard = null;   // which card (if any) is currently being dragged
let offsetX = 0;
let offsetY = 0;

cards.forEach(card => {
  card.addEventListener('mousedown', (e) => {
    // If the click started on the close button, don't start dragging —
    // otherwise closing a card would also briefly "grab" it.
    if (e.target.closest('.close-btn')) return;

    activeCard = card;

    // getBoundingClientRect() gives the card's CURRENT on-screen position,
    // which we need because the card starts out centered using
    // top:50%/left:50% + transform — not a plain pixel position.
    const rect = card.getBoundingClientRect();

    // Switch the card to a plain pixel-based position matching exactly
    // where it visually already is, and remove the centering transform
    // so it doesn't jump when we start setting left/top directly.
    card.style.left = rect.left + 'px';
    card.style.top = rect.top + 'px';
    card.style.transform = 'none';
    card.dataset.positioned = 'true';

    // How far the mouse is from the card's top-left corner
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;

    card.classList.add('dragging');
  });
});

document.addEventListener('mousemove', (e) => {
  if (!activeCard) return;   // nothing being dragged, do nothing

  activeCard.style.left = (e.clientX - offsetX) + 'px';
  activeCard.style.top = (e.clientY - offsetY) + 'px';
});

document.addEventListener('mouseup', () => {
  if (activeCard) {
    activeCard.classList.remove('dragging');
  }
  activeCard = null;
});