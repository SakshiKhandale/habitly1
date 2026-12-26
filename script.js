// ==========================================================
// Habitly - Week 2
// Your JavaScript starts here.
//
//Plan for this week:
//   1. Create a habits array and a render function
//   2. Add and delete habits
//   3. Complete today + live summary + localStorage
//   4. Daily quote card (fetch)
//
// Tip: get today's date as YYYY-MM-DD in your local time:
//   new Date().toLocaleDateString('en-CA')
// ==========================================================



// 1. Select HTML Elements

const habitList = document.getElementById("habit-list");

const habitForm = document.getElementById("habit-form");

const habitInput = document.getElementById("habit-input");

const message = document.getElementById("message");

const doneToday = document.getElementById("done-today");

const totalHabits = document.getElementById("total-habits");

const progress = document.getElementById("progress");

const emojiPicker = document.getElementById("emoji-picker");

const quoteText = document.getElementById("quote-text");

const quoteAuthor = document.getElementById("quote-author");


// 2. Initial Habits Array

const defaultHabits = [

    {
        id: "habit-1",
        name: "Drink 8 glasses of water",
        emoji: "💧",
        completedDates: []
    },

    {
        id: "habit-2",
        name: "Morning run",
        emoji: "🏃",
        completedDates: []
    },

    {
        id: "habit-3",
        name: "Read 20 pages",
        emoji: "📚",
        completedDates: []
    },

    {
        id: "habit-4",
        name: "Solve one DSA problem",
        emoji: "💻",
        completedDates: []
    },

    {
        id: "habit-5",
        name: "10 minutes of meditation",
        emoji: "🧘",
        completedDates: []
    }

];


let habits = [];

let selectedEmoji = "💧";

const STORAGE_KEY = "habitlyHabits";


// 3. Get Today's Date

function getTodayDate() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;

}


// Display Current Date

function displayDate() {

    const today = new Date();

    document.getElementById("today-date").textContent =
        today.toLocaleDateString("en-IN", {

            weekday: "long",

            day: "numeric",

            month: "long"

        });

}


// 4. Load Habits from localStorage

function loadHabits() {

    try {

        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData === null) {

            habits = defaultHabits.map(habit => ({
                ...habit,
                completedDates: []
            }));

            saveHabits();

            return;

        }

        const parsedData = JSON.parse(savedData);

        if (!Array.isArray(parsedData)) {

            throw new Error("Invalid habit data");

        }

        habits = parsedData.filter(habit =>

            habit &&
            typeof habit.id === "string" &&
            typeof habit.name === "string" &&
            typeof habit.emoji === "string" &&
            Array.isArray(habit.completedDates) &&
            habit.completedDates.every(date =>
                typeof date === "string"
            )

        );

    }

    catch (error) {

        console.error("Error loading habits:", error);

        habits = defaultHabits.map(habit => ({
            ...habit,
            completedDates: []
        }));

        showMessage("Saved data could not be loaded. Default habits restored.");

    }

}


// 5. Save Habits to localStorage

function saveHabits() {

    try {

        localStorage.setItem(

            STORAGE_KEY,

            JSON.stringify(habits)

        );

    }

    catch (error) {

        console.error("Error saving habits:", error);

        showMessage("Unable to save data. Please check browser storage.");

    }

}


// 6. Escape HTML

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        };

        return entities[character];

    });

}


// 7. Create Individual Habit Card

function createHabitCard(habit) {

    const completed = habit.completedDates.includes(getTodayDate());

    return `

        <article class="habit-card ${completed ? "completed" : ""}">

            <div class="habit-emoji" aria-hidden="true">
                ${escapeHTML(habit.emoji)}
            </div>

            <h3 class="habit-name">
                ${escapeHTML(habit.name)}
            </h3>

            <p class="habit-streak">
                ${completed ? "✓ Completed today" : "Keep going! 🌱"}
            </p>

            <div class="habit-actions">

                <button

                    type="button"

                    class="btn ${completed ? "done" : ""}"

                    data-action="complete"

                    data-id="${escapeHTML(habit.id)}"

                >

                    ${completed ? "✓ Completed" : "Complete"}

                </button>


                <button

                    type="button"

                    class="delete-btn"

                    data-action="delete"

                    data-id="${escapeHTML(habit.id)}"

                >

                    🗑 Delete

                </button>

            </div>

        </article>

    `;

}


// 8. Render All Habit Cards

function renderHabits() {

    if (habits.length === 0) {

        habitList.innerHTML = `

            <div class="empty-state">

                <span>🌱</span>

                <h3>No habits yet!</h3>

                <p>Add your first habit and start growing.</p>

            </div>

        `;

    }

    else {

        habitList.innerHTML = habits.map(createHabitCard).join("");

    }

    updateSummary();

}


// 9. Update Live Summary

function updateSummary() {

    const total = habits.length;

    const today = getTodayDate();

    const completed = habits.filter(habit =>

        habit.completedDates.includes(today)

    ).length;

    const percentage = total === 0

        ? 0

        : Math.round((completed / total) * 100);


    doneToday.textContent = `${completed}/${total}`;

    totalHabits.textContent = total;

    progress.textContent = `${percentage}%`;

}


// 10. Show Friendly Messages

function showMessage(text) {

    message.textContent = text;

}


// 11. Select Emoji

emojiPicker.addEventListener("click", function(event) {

    const button = event.target.closest(".emoji-option");

    if (!button) return;

    selectedEmoji = button.dataset.emoji;

    document.querySelectorAll(".emoji-option").forEach(option => {

        option.classList.remove("selected");

    });

    button.classList.add("selected");

});


// 12. Generate Unique Habit ID

function generateId() {

    if (window.crypto && window.crypto.randomUUID) {

        return window.crypto.randomUUID();

    }

    return Date.now().toString() + Math.random().toString(36).slice(2);

}


// 13. Add New Habit

habitForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const habitName = habitInput.value.trim();


    // Check Empty Input

    if (habitName === "") {

        showMessage("Please enter a habit name!");

        habitInput.focus();

        return;

    }


    // Check Duplicate Habit

    const duplicate = habits.some(habit =>

        habit.name.toLowerCase() === habitName.toLowerCase()

    );

    if (duplicate) {

        showMessage("This habit already exists!");

        habitInput.focus();

        return;

    }


    // Create New Habit Object

    const newHabit = {

        id: generateId(),

        name: habitName,

        emoji: selectedEmoji,

        completedDates: []

    };


    // Add Habit to Array

    habits.push(newHabit);


    // Save and Render

    saveHabits();

    renderHabits();


    // Clear Input

    habitInput.value = "";

    showMessage("Habit added successfully! 🎉");

    habitInput.focus();

});


// 14. Complete and Delete Habits

habitList.addEventListener("click", function(event) {

    const button = event.target.closest("button");

    if (!button) return;

    const habitId = button.dataset.id;

    const action = button.dataset.action;

    const habit = habits.find(item => item.id === habitId);

    if (!habit) return;


    // Complete Habit

    if (action === "complete") {

        const today = getTodayDate();

        const index = habit.completedDates.indexOf(today);

        if (index === -1) {

            habit.completedDates.push(today);

            showMessage("Amazing! Habit completed! 🎉");

        }

        else {

            habit.completedDates.splice(index, 1);

            showMessage("Habit marked as incomplete.");

        }

        saveHabits();

        renderHabits();

    }


    // Delete Habit

    else if (action === "delete") {

        const confirmation = confirm(

            `Are you sure you want to delete "${habit.name}"?`

        );

        if (confirmation) {

            habits = habits.filter(item => item.id !== habitId);

            saveHabits();

            renderHabits();

            showMessage("Habit deleted successfully!");

        }

    }

});


// 15. Daily Quote API

async function loadDailyQuote() {

    quoteText.textContent = "Loading...";

    quoteAuthor.textContent = "";


    // Fallback Quotes

    const fallbackQuotes = [

        {
            quote: "Small steps every day lead to big results.",
            author: "Habitly"
        },

        {
            quote: "Success is the sum of small efforts repeated daily.",
            author: "Robert Collier"
        },

        {
            quote: "Believe you can and you're halfway there.",
            author: "Theodore Roosevelt"
        },

        {
            quote: "Great things are done by a series of small things brought together.",
            author: "Vincent van Gogh"
        },

        {
            quote: "Your future is created by what you do today.",
            author: "Habitly"
        }

    ];


    try {

        // Fetch Random Quote

        const response = await fetch(

            "https://dummyjson.com/quotes/random"

        );


        if (!response.ok) {

            throw new Error("Quote API failed");

        }


        const data = await response.json();


        if (

            typeof data.quote !== "string" ||

            typeof data.author !== "string"

        ) {

            throw new Error("Invalid quote data");

        }


        quoteText.textContent = `"${data.quote}"`;

        quoteAuthor.textContent = `— ${data.author}`;

    }


    catch (error) {

        console.error("Quote Error:", error);


        // Select Random Fallback Quote

        const randomIndex = Math.floor(

            Math.random() * fallbackQuotes.length

        );

        const quote = fallbackQuotes[randomIndex];


        quoteText.textContent = `"${quote.quote}"`;

        quoteAuthor.textContent = `— ${quote.author}`;

    }

}


// 16. Initialize Habitly Application

function initializeApp() {

    displayDate();

    loadHabits();

    renderHabits();

    loadDailyQuote();

}


// Run Application

initializeApp();