// NormalizationStation Dialogue Engine

let playerName = "";
let playerKnowsNormalization = null;

let dialogueData = null;
let currentNode = null;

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
    speakerName.textContent =
        node.speaker;
    dialogueText.textContent =
        formatDialogue(node.text);

    // Hide all interaction controls
    continueButton.hidden = true;
    nameSection.hidden = true;
    choiceSection.hidden = true;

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


// Start the game

loadDialogue("intro.json");