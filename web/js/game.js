// NormalizationStation Dialogue Engine

let playerName = "";
let playerKnowsNormalization = null;

let dialogueData = null;
let currentNode = null;
// Current player location
let currentStation = "unnorm";
let selectedCells = new Set();
let selectedColumns = new Set();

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

const trainingPanel =
    document.getElementById("training-panel");

const trainingTitle =
    document.getElementById("training-title");

const trainingInstructions =
    document.getElementById("training-instructions");

const trainingTableContainer =
    document.getElementById("training-table-container");

const trainingFeedback =
    document.getElementById("training-feedback");

const trainingActions =
    document.getElementById("training-actions");

const actionButton =
    document.getElementById("action-button");

const lessonImageView =
    document.getElementById("lesson-image-view");

const lessonImage =
    document.getElementById("lesson-image");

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
        trainingPanel.hidden = true;
        trainingFeedback.textContent = "";
        trainingActions.innerHTML = "";
        selectedCells.clear();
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

async function travelToStation(node) {
    // Update the player's current station
    currentStation = node.station;
    if (currentStation === "bcnf") {
        document.getElementById("game-title")
            .classList.add("game-complete");
    }
    // Update the map marker
    updateMapMarker();
    // Load the station's dialogue
    if (node.nextFile) {
        await loadDialogue(node.nextFile);
    }
}

async function beginTraining(node) {
    // Return to the conductor's cabin
    changeBackground(
        "images/conductor_cabin.png"
    );
    // Load the next training dialogue
    if (node.nextFile) {
        await loadDialogue(node.nextFile);
    }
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

    // Display the figure associated with this dialogue node.
    const keyFigurePanel =
        document.getElementById("key-figure-panel");

    if (keyFigurePanel) {
        keyFigurePanel.hidden = !node.figure;

        if (node.figure) {
            showKeyFigure(node.figure);
        }
    }

    // Reset training panel for each node
    trainingPanel.hidden = true;
    trainingFeedback.textContent = "";
    trainingActions.innerHTML = "";
    trainingInstructions.textContent = "";
    selectedColumns.clear();
    selectedCells.clear();

    if (node.table) {
        trainingPanel.hidden = false;
        trainingTitle.textContent =
            node.type === "training_question" ||
            node.type === "column_selection"
                ? "Database Challenge"
                : "Database Training";
        renderTrainingTable(node.table);
    }

    // Hide all interaction controls
    continueButton.hidden = true;
    nameSection.hidden = true;
    choiceSection.hidden = true;
    beginJourneyButton.hidden = true;
    actionButton.hidden = true;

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

        case "training_question":
            showTrainingQuestion(node);
            break;

        case "cell_selection":
            showCellSelectionChallenge(node);
            break;

        case "column_selection":
            showColumnSelectionChallenge(node);
            break;

        case "table_choice":
            showTableChoiceChallenge(node);
            break;

        case "depart_station":
            actionButton.textContent =
                node.buttonText || "Depart";
            actionButton.hidden = false;
            actionButton.onclick = () =>
                travelToStation(node);
            break;

        case "begin_training":
            actionButton.textContent =
                node.buttonText || "Begin Training";
            actionButton.hidden = false;
            actionButton.onclick = () =>
                beginTraining(node);
            break;

        case "show_image":
            showLessonImage(node);
            break;
    }
}


// Continue to next dialogue node

function continueDialogue() {
    if (currentNode.nextFile) {
        loadDialogue(currentNode.nextFile);
    } else if (currentNode.next) {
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
    lessonImageView.hidden = true;
}

function openReference() {
    toolTitle.textContent =
        "📚 Normal Forms Quick Reference";
    mapView.hidden = true;
    referenceView.hidden = false;
    toolOverlay.hidden = false;
    backButton.focus();
    lessonImageView.hidden = true;
}

function closeTool() {
    toolOverlay.hidden = true;
    mapView.hidden = true;
    referenceView.hidden = true;
    lessonImageView.hidden = true;
    // If this was a lesson image,
    // advance the dialogue after closing it.
    if (
        currentNode &&
        currentNode.type === "show_image"
    ) {
        showNode(currentNode.next);
    }
}

function renderTrainingTable(tableId) {
    trainingTableContainer.innerHTML = "";
    const tableData = dialogueData.tables?.[tableId];
    if (!tableData) {
        return;
    }

    const table =
        document.createElement("table");

    table.className = "training-table";
    const headerRow =
        document.createElement("tr");

    tableData.columns.forEach((column, index) => {
        const th =
            document.createElement("th");
        th.textContent = column;
        if (
            tableData.invalidColumns?.includes(index)
        ) {
            th.classList.add("invalid-column");
        }
        headerRow.appendChild(th);
    });

    const thead =
        document.createElement("thead");

    thead.appendChild(headerRow);
    table.appendChild(thead);

    const tbody =
        document.createElement("tbody");

    tableData.rows.forEach((row, rowIndex) => {
        const tr =
            document.createElement("tr");

        row.forEach((value, columnIndex) => {
            const td =
                document.createElement("td");

            td.textContent = value;
            const isInvalid =
                tableData.invalidCells?.some(
                    ([r, c]) =>
                        r === rowIndex &&
                        c === columnIndex
                );

            const isValid =
                tableData.validColumns?.includes(
                    columnIndex
                );

            if (isInvalid) {
                td.classList.add("invalid");
            } else if (isValid) {
                td.classList.add("valid");
            }

            tr.appendChild(td);
        });

        tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    trainingTableContainer.appendChild(table);
}

function enableCellSelection() {
    selectedCells.clear();
    const cells = trainingTableContainer.querySelectorAll(
        "tbody td"
    );

    cells.forEach((cell, index) => {
        const rowIndex =
            Math.floor(index / currentTableColumnCount());
        const columnIndex =
            index % currentTableColumnCount();

        const cellKey =
            `${rowIndex},${columnIndex}`;

        cell.classList.add("selectable");
        cell.tabIndex = 0;
        cell.setAttribute("role", "button");
        cell.setAttribute("aria-pressed", "false");
        cell.setAttribute(
            "aria-label",
            `Row ${rowIndex + 1}, column ${columnIndex + 1}: ${cell.textContent}`
        );

        function toggleCell() {
            if (selectedCells.has(cellKey)) {
                selectedCells.delete(cellKey);
                cell.classList.remove("selected");
                cell.setAttribute("aria-pressed", "false");
            } else {
                selectedCells.add(cellKey);
                cell.classList.add("selected");
                cell.setAttribute("aria-pressed", "true");
            }
        }

        cell.addEventListener(
            "click",
            toggleCell
        );

        cell.addEventListener(
            "keydown",
            event => {
                if (event.key === "Enter" ||
                    event.key === " ") {
                    event.preventDefault();
                    toggleCell();
                }
            }
        );

    });
}

function currentTableColumnCount() {
    return trainingTableContainer.querySelectorAll(
        "thead th"
    ).length;
}
function showCellSelectionChallenge(node) {
    trainingInstructions.textContent =
        node.question;
    trainingActions.innerHTML = "";
    selectedCells.clear();
    enableCellSelection();
    const checkButton =
        document.createElement("button");
    checkButton.textContent =
        "Check Answers";
    checkButton.addEventListener(
        "click",
        () => checkCellSelections(node)
    );
    trainingActions.appendChild(checkButton);
}

function checkCellSelections(node) {
    const tableData =
        dialogueData.tables[node.table];
    const correctCells = new Set(
        tableData.correctCells.map(
            ([row, col]) => `${row},${col}`
        )
    );

    const allCorrect =
        selectedCells.size === correctCells.size &&
        [...selectedCells].every(
            cell => correctCells.has(cell)
        );

    const cells =
        trainingTableContainer.querySelectorAll(
            "tbody td"
        );

    const columnCount =
        currentTableColumnCount();

    cells.forEach((cell, index) => {
        const row =
            Math.floor(index / columnCount);

        const col =
            index % columnCount;

        const key = `${row},${col}`;
        cell.classList.remove(
            "correct-selection",
            "incorrect-selection"
        );

        if (selectedCells.has(key)) {
            if (correctCells.has(key)) {
                cell.classList.add(
                    "correct-selection"
                );
            } else {
                cell.classList.add(
                    "incorrect-selection"
                );
            }
        }
    });

    if (allCorrect) {
        trainingFeedback.textContent =
            "Excellent! You identified every atomicity violation!";
        trainingFeedback.style.color =
            "#8be9a0";
        trainingActions.innerHTML = "";
        const nextButton =
            document.createElement("button");
        nextButton.textContent =
            "Continue ➜";
        nextButton.addEventListener(
            "click",
            () => showNode(node.next)
        );

        trainingActions.appendChild(nextButton);

    } else {
        trainingFeedback.textContent =
            "Not quite! Review the highlighted cells. " +
            "Look for cells containing multiple separate values, " +
            "then adjust your selections and try again.";
        trainingFeedback.style.color =
            "#ffb3a7";
    }
}

function showTrainingQuestion(node) {
    trainingInstructions.textContent =
        node.question;

    trainingActions.innerHTML = "";
    node.answers.forEach(answer => {
        const button =
            document.createElement("button");
        button.textContent =
            answer.text;

        button.addEventListener(
            "click",
            () => checkTrainingAnswer(answer, node)
        );
        trainingActions.appendChild(button);
    });
}

function checkTrainingAnswer(answer, node) {
    trainingFeedback.textContent =
        answer.feedback;
    if (answer.correct) {
        trainingFeedback.style.color =
            "#8be9a0";
        trainingActions.innerHTML = "";
        const nextButton =
            document.createElement("button");
        nextButton.textContent =
            "Continue ➜";
        nextButton.addEventListener(
            "click",
            () => showNode(node.next)
        );
        trainingActions.appendChild(nextButton);
    } else {
        trainingFeedback.style.color =
            "#ffb3a7";
    }
}

function showColumnSelectionChallenge(node) {
    selectedColumns.clear();
    trainingInstructions.textContent =
        node.question;
    trainingActions.innerHTML = "";
    const headers =
        trainingTableContainer.querySelectorAll(
            "thead th"
        );

    headers.forEach((header, index) => {
        header.classList.add(
            "selectable-column"
        );
        header.tabIndex = 0;
        header.setAttribute("role", "button");
        header.setAttribute("aria-pressed", "false");
        function toggleColumn() {
            if (selectedColumns.has(index)) {
                selectedColumns.delete(index);
                header.classList.remove(
                    "selected-column"
                );
                header.setAttribute(
                    "aria-pressed",
                    "false"
                );
            } else {
                selectedColumns.add(index);
                header.classList.add(
                    "selected-column"
                );
                header.setAttribute(
                    "aria-pressed",
                    "true"
                );
            }
        }

        header.addEventListener(
            "click",
            toggleColumn
        );

        header.addEventListener(
            "keydown",
            event => {
                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {
                    event.preventDefault();
                    toggleColumn();
                }
            }
        );
    });

    const checkButton =
        document.createElement("button");
    checkButton.textContent =
        "Check Answers";
    checkButton.addEventListener(
        "click",
        () => checkColumnSelections(node)
    );
    trainingActions.appendChild(checkButton);
}

function checkColumnSelections(node) {
    const tableData =
        dialogueData.tables[node.table];
    const correctColumns =
        new Set(tableData.correctColumns);
    const allCorrect =
        selectedColumns.size === correctColumns.size &&
        [...selectedColumns].every(
            index => correctColumns.has(index)
        );

    const headers =
        trainingTableContainer.querySelectorAll(
            "thead th"
        );

    headers.forEach((header, index) => {
        header.classList.remove(
            "correct-column",
            "incorrect-column"
        );
        if (selectedColumns.has(index)) {
            if (correctColumns.has(index)) {
                header.classList.add(
                    "correct-column"
                );
            } else {
                header.classList.add(
                    "incorrect-column"
                );
            }
        }
    });

    if (allCorrect) {
        trainingFeedback.textContent =
            "Excellent! You identified every repeating column!";
        trainingFeedback.style.color =
            "#8be9a0";
        trainingActions.innerHTML = "";
        const nextButton =
            document.createElement("button");
        nextButton.textContent =
            "Continue ➜";
        nextButton.addEventListener(
            "click",
            () => showNode(node.next)
        );
        trainingActions.appendChild(nextButton);
    } else {
        trainingFeedback.textContent =
            "Not quite! Look for columns that store " +
            "the same type of information in numbered slots.";
        trainingFeedback.style.color =
            "#ffb3a7";
    }
}

function showTableChoiceChallenge(node) {
    trainingPanel.hidden = false;
    trainingTitle.textContent =
        "Repeating Groups Challenge";

    trainingInstructions.textContent =
        node.question;

    trainingTableContainer.innerHTML = "";
    trainingActions.innerHTML = "";
    node.options.forEach(option => {
        const button =
            document.createElement("button");

        button.className =
            "table-choice-option";

        const title =
            document.createElement("strong");

        title.textContent =
            option.label;

        const description =
            document.createElement("span");

        description.textContent =
            option.description;
        button.appendChild(title);
        button.appendChild(description);
        button.addEventListener(
            "click",
            () => checkTableChoice(option, node)
        );
        trainingActions.appendChild(button);
    });
}

function checkTableChoice(option, node) {
    trainingFeedback.textContent =
        option.feedback;
    if (option.correct) {
        trainingFeedback.style.color =
            "#8be9a0";
        trainingActions.innerHTML = "";
        const nextButton =
            document.createElement("button");
        nextButton.textContent =
            "Continue ➜";
        nextButton.addEventListener(
            "click",
            () => showNode(node.next)
        );
        trainingActions.appendChild(nextButton);
    } else {
        trainingFeedback.style.color =
            "#ffb3a7";
    }
}

function showLessonImage(node) {
    toolTitle.textContent =
        node.imageTitle || "Lesson Image";
    lessonImage.src =
        node.image;
    lessonImage.alt =
        node.imageTitle || "Lesson illustration";
    mapView.hidden = true;
    referenceView.hidden = true;
    lessonImageView.hidden = false;
    toolOverlay.hidden = false;
    backButton.focus();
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

// beginJourneyButton.addEventListener(
//     "click",
//     () => {
//         currentStation = "1nf";
//         showNode("journey_started");
//     }
// );

beginJourneyButton.addEventListener(
    "click",
    () => {
        // Training takes place inside the cabin.
        // Do not advance the station yet.
        loadDialogue("primary_key_training.json");
    }
);


// Start the game

loadDialogue("intro.json");