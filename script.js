
const puzzles = [
  {
    title: "THE FIRST FOOTPRINT",
    difficulty: "HARD",
    description: "An archive contains a message left by its creator. Find the four-digit access code.",
    content: `ARCHIVE FRAGMENT:

2, 3, 5, 8, 12, 17, ?

SYSTEM NOTE:

Find the missing number.
Then append the number of letters in ZERO,
written as TWO DIGITS.

Example: 4 becomes 04.

ENTER THE FOUR-DIGIT CODE.`,
    answer: "2304",
    hint: "Look at the differences between consecutive numbers. They increase by one each time.",
    evidence: "The missing number is 23. ZERO contains four letters, represented as 04."
  },

  {
    title: "THE CIPHER",
    difficulty: "HARD",
    description: "A message has been shifted through an alphabet. Recover its original meaning.",
    content: `ENCRYPTED MESSAGE:

FRGH

KEY: SHIFT EACH LETTER BACK BY 3.

Recover the original four-letter word.`,
    answer: "CODE",
    hint: "Move every letter three positions backward in the alphabet.",
    evidence: "The encrypted message uses a Caesar shift of three positions."
  },

  {
    title: "THE MACHINE",
    difficulty: "EXPERT",
    description: "The machine records data in binary. Convert the following sequence into decimal.",
    content: `BINARY RECORD:

00010100

Convert this binary number into decimal.

ENTER THE NUMERIC VALUE.`,
    answer: "20",
    hint: "Each position represents a power of two. Add the values of the positions containing 1.",
    evidence: "The machine stores its numerical records in binary."
  },

  {
    title: "THE MISSING ARCHIVE",
    difficulty: "EXPERT",
    description: "A sequence has been damaged. Find the missing number.",
    content: `ARCHIVE TIMELINE:

1, 4, 9, 16, 25, ?

Identify the next value.

What mathematical pattern connects these numbers?`,
    answer: "36",
    hint: "These numbers are consecutive perfect squares.",
    evidence: "The missing archive number is 36, the square of six."
  },

  {
    title: "THE MIRROR",
    difficulty: "EXTREME",
    description: "The archive creator left a reversed message. Read it correctly.",
    content: `REVERSED MESSAGE:

NOITULOS EHT SI YEK EHT

Decode the complete sentence.

ENTER THE ORIGINAL MESSAGE.`,
    answer: "THE KEY IS THE SOLUTION",
    hint: "Reverse the entire character sequence, not individual words.",
    evidence: "The creator hides instructions by reversing entire messages."
  },

  {
    title: "THE VIGENERE",
    difficulty: "EXTREME",
    description: "Decode the encrypted word using the repeating key provided.",
    content: `CIPHERTEXT: RIJVS

KEY: KEY

Use standard Vigenere decryption.

ENTER THE FIVE-LETTER WORD.`,
    answer: "HELLO",
    hint: "Repeat KEY until it matches the ciphertext length. Subtract each key letter's alphabet position.",
    evidence: "The archive uses a repeating-key Vigenere cipher."
  },

  {
    title: "THE COORDINATES",
    difficulty: "EXTREME",
    description: "The creator left a coordinate-based message. Recover the hidden four-letter code.",
    content: `GRID:

A B C D E
F G H I J
K L M N O
P Q R S T
U V W X Y

POSITIONS:

2,1 / 1,2 / 2,3 / 3,4

Each coordinate represents ROW, COLUMN.

Read the letters in order.
ENTER THE FOUR-LETTER CODE.`,
    answer: "FBHN",
    hint: "The first coordinate selects the row. The second selects the column. Repeat for all four positions.",
    evidence: "The recovered message is FBHN, extracted from a five-by-five letter grid."
  },

  {
    title: "THE LOGIC VAULT",
    difficulty: "NIGHTMARE",
    description: "Three statements are recorded. Exactly one is true. Identify the correct door.",
    content: `DOOR A: THE EXIT IS BEHIND DOOR B.

DOOR B: THE EXIT IS NOT BEHIND DOOR B.

DOOR C: THE EXIT IS NOT BEHIND DOOR A.

RULE:

Exactly ONE statement is true.

Which door contains the exit?

ENTER A, B OR C.`,
    answer: "A",
    hint: "Test each possible exit location. Count how many statements become true in each case.",
    evidence: "Only Door A satisfies the condition that exactly one statement is true."
  },

  {
    title: "THE CROSS-LAYER",
    difficulty: "NIGHTMARE",
    description: "The archive changes its numerical representation. Convert the binary record into hexadecimal.",
    content: `FINAL RECORD:

0010 0000

Convert the binary number into hexadecimal.

ENTER TWO CHARACTERS.

DO NOT ENTER A DECIMAL VALUE.`,
    answer: "20",
    hint: "Split the binary sequence into two four-bit groups. Convert each group into one hexadecimal digit.",
    evidence: "The binary record 00100000 corresponds to hexadecimal 20."
  },

  {
    title: "THE BLACKBOX",
    difficulty: "IMPOSSIBLE",
    description: "The final archive tests your understanding of every previous challenge. Find the common concept.",
    content: `THE CREATOR LEFT ONE LAST MESSAGE:

Patterns.
Shifts.
Binary.
Sequences.
Mirrors.
Keys.
Coordinates.
Logic.
Conversion.

All these methods transform or represent information.

What single concept connects them?

ENTER THE FINAL CONCEPT.`,
    answer: "ENCODING",
    hint: "Think about how information is represented in different forms and transformed into something another system can interpret.",
    evidence: "Every archive explored a different method of encoding or representing information."
  }
];

const $ = id => document.getElementById(id);

const SAVE_KEY = "blackbox-save";

let level = 0;
let hints = 3;
let unlocked = [];
let evidence = [];
let solved = false;


// ========================================
// SAVE SYSTEM
// ========================================

function save(levelToSave = level) {
  const data = {
    level: levelToSave,
    hints,
    unlocked,
    evidence
  };

  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}


function restore() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);

    if (!raw) {
      resetVariables();
      return;
    }

    const data = JSON.parse(raw);

    const valid =
      Number.isInteger(data.level) &&
      data.level >= 0 &&
      data.level <= puzzles.length &&
      Number.isInteger(data.hints) &&
      data.hints >= 0 &&
      data.hints <= 3 &&
      Array.isArray(data.unlocked) &&
      Array.isArray(data.evidence) &&
      data.unlocked.length === data.level &&
      data.evidence.length === data.level &&
      data.unlocked.every((n, i) => n === i + 1) &&
      data.evidence.every(item => typeof item === "string");

    if (!valid) {
      localStorage.removeItem(SAVE_KEY);
      resetVariables();
      return;
    }

    level = data.level;
    hints = data.hints;
    unlocked = data.unlocked;
    evidence = data.evidence;

  } catch (error) {
    console.error("Save recovery failed:", error);
    localStorage.removeItem(SAVE_KEY);
    resetVariables();
  }
}


function resetVariables() {
  level = 0;
  hints = 3;
  unlocked = [];
  evidence = [];
  solved = false;
}


// ========================================
// SCREEN MANAGEMENT
// ========================================

function showScreen(id) {
  ["intro", "game", "ending"].forEach(screen => {
    $(screen).classList.toggle("hidden", screen !== id);
  });
}


function log(message) {
  $("log").textContent = "> " + message;
}


// ========================================
// GAME STATISTICS
// ========================================

function updateStats() {
  $("levelNumber").textContent =
    String(Math.min(level + 1, 10)).padStart(2, "0");

  $("progress").textContent = unlocked.length;

  $("hints").textContent = hints;

  $("progressBar").style.width =
    (unlocked.length / puzzles.length * 100) + "%";
}


// ========================================
// PUZZLE DISPLAY
// ========================================

function renderPuzzle() {

  if (level >= puzzles.length) {
    finishGame();
    return;
  }

  solved = false;

  const puzzle = puzzles[level];

  $("difficulty").textContent = puzzle.difficulty;
  $("puzzleTitle").textContent = puzzle.title;
  $("puzzleDescription").textContent = puzzle.description;
  $("puzzleContent").textContent = puzzle.content;

  $("answerInput").value = "";
  $("answerInput").disabled = false;

  $("answerForm").querySelector("button").disabled = false;

  $("feedback").textContent = "";

  $("evidence").classList.add("hidden");

  updateStats();

  log(
    "ARCHIVE " +
    String(level + 1).padStart(2, "0") +
    " LOADED. INVESTIGATION ACTIVE."
  );

  $("answerInput").focus();
}


// ========================================
// ANSWER VALIDATION
// ========================================

function normalize(value) {
  return value.toUpperCase().replace(/\s+/g, "");
}


// ========================================
// START GAME
// ========================================

$("startBtn").addEventListener("click", () => {

  restore();

  showScreen("game");

  if (level >= puzzles.length) {
    finishGame();
  } else {
    renderPuzzle();
  }

});


// ========================================
// SUBMIT ANSWER
// ========================================

$("answerForm").addEventListener("submit", event => {

  event.preventDefault();

  if (solved || level >= puzzles.length) return;

  const answer = normalize($("answerInput").value);

  const correct = normalize(puzzles[level].answer);

  if (!answer) return;

  if (answer === correct) {

    solved = true;

    const currentPuzzle = puzzles[level];

    unlocked.push(level + 1);

    evidence.push(currentPuzzle.evidence);

    // Save the next level immediately.
    // Refreshing during the success animation
    // will not repeat the completed archive.

    save(level + 1);

    $("feedback").textContent =
      "✓ ARCHIVE DECRYPTED. ACCESS GRANTED.";

    $("feedback").style.color = "var(--green)";

    $("answerInput").disabled = true;

    $("answerForm").querySelector("button").disabled = true;

    log("ARCHIVE UNLOCKED. NEW EVIDENCE RECOVERED.");

    updateStats();

    setTimeout(() => {

      level++;

      renderPuzzle();

    }, 1800);

  } else {

    $("feedback").textContent =
      "ACCESS DENIED. INVESTIGATE THE EVIDENCE.";

    $("feedback").style.color = "var(--red)";

    log("INCORRECT SOLUTION. ARCHIVE REMAINS SEALED.");

  }

});


// ========================================
// HINT SYSTEM
// ========================================

$("hintBtn").addEventListener("click", () => {

  if (solved || level >= puzzles.length) return;

  if (hints <= 0) {

    $("feedback").textContent = "NO HINTS REMAINING.";

    $("feedback").style.color = "var(--red)";

    return;
  }

  hints--;

  $("feedback").textContent =
    "HINT: " + puzzles[level].hint;

  $("feedback").style.color = "var(--green)";

  updateStats();

  save();

});


// ========================================
// EVIDENCE BOARD
// ========================================

$("evidenceBtn").addEventListener("click", () => {

  $("evidence").classList.remove("hidden");

  $("evidenceList").replaceChildren();

  if (evidence.length === 0) {

    $("evidenceList").textContent =
      "NO EVIDENCE RECOVERED.";

    return;
  }

  evidence.forEach((item, index) => {

    const div = document.createElement("div");

    div.className = "evidence-item";

    div.textContent =
      `FILE ${String(index + 1).padStart(2, "0")}: ${item}`;

    $("evidenceList").appendChild(div);

  });

});


$("closeEvidence").addEventListener("click", () => {

  $("evidence").classList.add("hidden");

});


// ========================================
// GAME COMPLETION
// ========================================

function finishGame() {

  showScreen("ending");

  $("endingText").textContent =
    "You unlocked all ten archives. The Blackbox was never a vault of secrets. It was a test of how humans interpret, transform and encode information. You have completed the investigation. Welcome to the ZERO DAY archive.";

  log("INVESTIGATION COMPLETE.");

  localStorage.removeItem(SAVE_KEY);

}


// ========================================
// RESTART INVESTIGATION
// ========================================

$("restartBtn").addEventListener("click", () => {

  resetVariables();

  localStorage.removeItem(SAVE_KEY);

  save();

  showScreen("game");

  renderPuzzle();

});

