// NormalizationStation Dialogue Engine

let playerName = "";
let playerKnowsNormalization = null;

let dialogueData = null;
let currentNode = null;
// Current player location
let currentStation = "unnorm";

const dialogueText =
    document.getElementById("dialogue-text");

const speakerName =
    document.getElementById("speaker-name");

const continueButton =
    document.getElementById("continue-button");

const nameSection =
    document.getElementById("name-section");

const nameInput =
    document.getElementById("player-name");

const nameSubmit =
    document.getElementById("name-submit");

const choiceSection =
    document.getElementById("choice-section");

const gameContainer =
    document.getElementById("game-container");

// Game tools

const mapButton =
    document.getElementById("map-button");

const referenceButton =
    document.getElementById("reference-button");

const toolOverlay =
    document.getElementById("tool-overlay");

const toolTitle =
    document.getElementById("tool-title");

const mapView =
    document.getElementById("map-view");

const referenceView =
    document.getElementById("reference-view");

const backButton =
    document.getElementById("back-button");

const locationMarker =
    document.getElementById("location-marker");

const beginJourneyButton =
    document.getElementById("begin-journey-button");

const gameToolbar =
    document.getElementById("game-toolbar");

const stationPositions = {

    unnorm: {
        left: "8%",
        top: "1%"
    },

    "1nf": {
        left: "63%",
        top: "4%"
    },

    "2nf": {
        left: "40%",
        top: "32%"
    },

    "3nf": {
        left: "5%",
        top: "65%"
    },

    bcnf: {
        left: "64%",
        top: "68%"
    }

};

// Load dialogue from JSON
async function loadDialogue(filename) {

    try {

        const response = await fetch(
            `dialogue/${filename}`
        );

        if (!response.ok) {
            throw new Error(
                `Failed to load ${filename}`
            );
        }

        dialogueData = await response.json();

        showNode(dialogueData.start);

    } catch (error) {

        console.error(
            "Dialogue loading error:",
            error
        );

        dialogueText.textContent =
            "Unable to load dialogue.";

    }
}


// Replace dialogue variables
function formatDialogue(text) {
    return text.replaceAll(
        "{playerName}",
        playerName
    );

}

// Change the scene background
function changeBackground(imagePath) {
    gameContainer.style.backgroundImage =
        `url("${imagePath}")`;
}

// Display a dialogue node
function showNode(nodeId) {
    const node = dialogueData.dialogue[nodeId];
    if (!node) {
        console.error(
            "Dialogue node not found:",
            nodeId
        );
        return;
    }
    currentNode = node;
    // Change background if this dialogue node specifies one
    if (node.background) {
        changeBackground(node.background);
    }
    if (nodeId === "cabin_arrival") {
        gameToolbar.hidden = false;
    }
    speakerName.textContent =
        node.speaker;
    dialogueText.textContent =
        formatDialogue(node.text);

    // Hide all interaction controls
    continueButton.hidden = true;
    nameSection.hidden = true;
    choiceSection.hidden = true;
    beginJourneyButton.hidden = true;

    // Display controls based on node type
    switch (node.type) {
        case "continue":
            continueButton.hidden = false;
            break;

        case "name_input":
            nameSection.hidden = false;
            nameInput.focus();
            break;

        case "choice":
            showChoices(node.choices);
            break;

        case "end":
            console.log(
                "Dialogue sequence completed."
            );
            break;

        case "begin_journey":
            beginJourneyButton.hidden = false;
            break;

    }

}


// Continue to next dialogue node

function continueDialogue() {
    if (currentNode.next) {
        showNode(currentNode.next);
    }
}


// Save player name

function submitName() {
    const enteredName =
        nameInput.value.trim();

    if (!enteredName) {
        nameInput.focus();
        return;
    }
    playerName = enteredName;
    showNode(currentNode.next);

}

// Generate choice buttons dynamically
function showChoices(choices) {
    choiceSection.innerHTML = "";
    choices.forEach(choice => {
        const button =
            document.createElement("button");

        button.textContent =
            choice.text;

        button.addEventListener(
            "click",
            () => selectChoice(choice)
        );
        choiceSection.appendChild(button);
    });
    choiceSection.hidden = false;
}


// Handle player choice
function selectChoice(choice) {
    if (typeof choice.value === "boolean") {
        playerKnowsNormalization =
            choice.value;
    }
    showNode(choice.next);
}

function updateMapMarker() {
    const position =
        stationPositions[currentStation];
    if (!position) {
        return;
    }
    locationMarker.style.left =
        position.left;
    locationMarker.style.top =
        position.top;
}


function openMap() {
    toolTitle.textContent =
        "🗺️ Normal Form Stations";
    mapView.hidden = false;
    referenceView.hidden = true;
    updateMapMarker();
    toolOverlay.hidden = false;
    backButton.focus();
}

function openReference() {
    toolTitle.textContent =
        "📚 Normal Forms Quick Reference";
    mapView.hidden = true;
    referenceView.hidden = false;
    toolOverlay.hidden = false;
    backButton.focus();
}

function closeTool() {
    toolOverlay.hidden = true;
    mapView.hidden = true;
    referenceView.hidden = true;
}

// Event listeners

continueButton.addEventListener(
    "click",
    continueDialogue
);

nameSubmit.addEventListener(
    "click",
    submitName
);

nameInput.addEventListener(
    "keydown",
    event => {
        if (event.key === "Enter") {
            submitName();
        }
    }
);

mapButton.addEventListener(
    "click",
    openMap
);

referenceButton.addEventListener(
    "click",
    openReference
);

backButton.addEventListener(
    "click",
    closeTool
);

beginJourneyButton.addEventListener(
    "click",
    () => {
        currentStation = "1nf";
        showNode("journey_started");
    }
);


// Start the game

loadDialogue("intro.json");