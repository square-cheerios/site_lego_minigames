let allThemes = [
    {
        name: "LEGO City",
        image: "/static/images/memory/city.png"
    },
    {
        name: "Bionicle",
        image: "/static/images/memory/bionicle.png"
    },
    {
        name: "Adventurers",
        image: "/static/images/memory/adventurers.png"
    },
    {
        name: "Speed Champions",
        image: "/static/images/memory/speed_champions.png"
    },
    {
        name: "Dreamzzz",
        image: "/static/images/memory/dreamzzz.png"
    },
    {
        name: "Harry Potter",
        image: "/static/images/memory/harry_potter.png"
    },
    {
        name: "Star Wars",
        image: "/static/images/memory/star_wars.png"
    },
    {
        name: "Ninjago",
        image: "/static/images/memory/ninjago.png"
    }
];

let cardBackImage = "/static/images/memory/lego_back.png";

let currentDifficulty = "";
let currentCards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;

function startMemoryGame(difficulty) {
    currentDifficulty = difficulty;

    document.getElementById("memory-difficulty-screen").classList.add("hidden");
    document.getElementById("memory-game-screen").classList.remove("hidden");

    let difficultyLabel = document.getElementById("memory-difficulty-label");
    difficultyLabel.innerText = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);

    setupCardsByDifficulty(difficulty);
    createBoard();
}

function setupCardsByDifficulty(difficulty) {
    let numberOfPairs;

    if (difficulty === "easy") {
        numberOfPairs = 3;
    } else if (difficulty === "medium") {
        numberOfPairs = 5;
    } else {
        numberOfPairs = 8;
    }

    let selectedThemes = allThemes.slice(0, numberOfPairs);

    currentCards = [];

    for (let i = 0; i < selectedThemes.length; i++) {
        currentCards.push(selectedThemes[i]);
        currentCards.push(selectedThemes[i]);
    }

    shuffleCards();
}

function shuffleCards() {
    currentCards.sort(function () {
        return Math.random() - 0.5;
    });
}

function createBoard() {
    let board = document.getElementById("memory-board");
    board.innerHTML = "";

    board.classList.remove("memory-easy", "memory-medium", "memory-hard");

    if (currentDifficulty === "easy") {
        board.classList.add("memory-easy");
    } else if (currentDifficulty === "medium") {
        board.classList.add("memory-medium");
    } else {
        board.classList.add("memory-hard");
    }

    resetStats();

    for (let i = 0; i < currentCards.length; i++) {
        let card = document.createElement("div");

        card.classList.add("memory-card");
        card.dataset.name = currentCards[i].name;
        card.dataset.index = i;

        card.innerHTML = `
            <div class="memory-card-inner">
                <div class="memory-card-face memory-card-back">
                    <img src="${cardBackImage}" alt="LEGO card back">
                </div>

                <div class="memory-card-face memory-card-front">
                    <img src="${currentCards[i].image}" alt="${currentCards[i].name}">
                </div>
            </div>
        `;

        card.addEventListener("click", flipCard);

        board.appendChild(card);
    }
}

function flipCard() {
    if (lockBoard) {
        return;
    }

    if (this.classList.contains("flipped") || this.classList.contains("matched")) {
        return;
    }

    this.classList.add("flipped");

    if (firstCard === null) {
        firstCard = this;
    } else {
        secondCard = this;
        moves++;

        document.getElementById("moves").innerText = moves;

        checkMatch();
    }
}

function checkMatch() {
    if (firstCard.dataset.name === secondCard.dataset.name) {
        firstCard.classList.add("matched");
        secondCard.classList.add("matched");

        matchedPairs++;

        resetTurn();

        if (matchedPairs === currentCards.length / 2) {
            document.getElementById("memory-message").innerText =
                "You matched all LEGO theme logos!";
        }
    } else {
        lockBoard = true;

        setTimeout(function () {
            firstCard.classList.remove("flipped");
            secondCard.classList.remove("flipped");

            resetTurn();
        }, 950);
    }
}

function resetTurn() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
}

function resetStats() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    moves = 0;
    matchedPairs = 0;

    document.getElementById("moves").innerText = "0";
    document.getElementById("memory-message").innerText = "";
}

function restartMemoryGame() {
    setupCardsByDifficulty(currentDifficulty);
    createBoard();
}

function changeMemoryDifficulty() {
    resetStats();

    document.getElementById("memory-board").innerHTML = "";
    document.getElementById("memory-game-screen").classList.add("hidden");
    document.getElementById("memory-difficulty-screen").classList.remove("hidden");
}