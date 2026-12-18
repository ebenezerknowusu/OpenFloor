document.addEventListener("DOMContentLoaded", function () {

    const STORAGE = {
        debates: "openfloorDebates",
        votes: "openfloorVotes",
        arguments: "openfloorArguments"
    };

    function getData(key) {
        try {
            return JSON.parse(localStorage.getItem(key)) || [];
        } catch {
            return [];
        }
    }

    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }


    function notify(message) {
        let notification = document.querySelector("#openfloor-notification");

        if (!notification) {
            notification = document.createElement("div");
            notification.id = "openfloor-notification";
            notification.setAttribute("role", "status");
            notification.setAttribute("aria-live", "polite");
            document.body.appendChild(notification);
        }

        notification.textContent = message;
        notification.classList.add("show");

        clearTimeout(notification.timer);

        notification.timer = setTimeout(function () {
            notification.classList.remove("show");
        }, 3000);
    }



    const debateForm = document.querySelector("[data-create-debate]");

    if (debateForm) {

        debateForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const formData = new FormData(debateForm);

            const topic = formData.get("topic").trim();
            const category = formData.get("category");
            const description = formData.get("description").trim();

            if (!topic || !category || !description) {
                notify("Please complete all debate fields.");
                return;
            }

            const debates = getData(STORAGE.debates);

            const newDebate = {
                id: "debate-" + Date.now(),
                title: topic,
                category: category,
                description: description,
                createdAt: new Date().toISOString()
            };

            debates.push(newDebate);

            saveData(STORAGE.debates, debates);

            debateForm.reset();

            notify("Your debate was created successfully!");

        });

    }



    const searchInput = document.querySelector("[data-debate-search]");
    const categoryFilter = document.querySelector("[data-category-filter]");

    const debateCards = document.querySelectorAll(
        "[data-vote-id], [data-created-debate]"
    );

    function filterDebates() {

        const searchText = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value.toLowerCase()
            : "all";

        debateCards.forEach(function (card) {

            const title = card.textContent.toLowerCase();
            const category = (card.dataset.category || "").toLowerCase();

            const matchesSearch = title.includes(searchText);

            const matchesCategory =
                selectedCategory === "all" ||
                category === selectedCategory;

            card.style.display =
                matchesSearch && matchesCategory ? "" : "none";

        });

    }

    if (searchInput) {
        searchInput.addEventListener("input", filterDebates);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener("change", filterDebates);
    }



    const debateList = document.querySelector("[data-debate-list]");

    if (debateList) {

        function displayDebates() {

            debateList.innerHTML = "";

            const debates = getData(STORAGE.debates);

            debates.forEach(function (debate) {

                const card = document.createElement("article");

                card.className = "content-card";
                card.dataset.createdDebate = debate.id;
                card.dataset.category = debate.category;

                const heading = document.createElement("h3");
                heading.textContent = debate.title;

                const description = document.createElement("p");
                description.textContent = debate.description;

                const category = document.createElement("p");
                category.textContent = "Category: " + debate.category;

                const link = document.createElement("a");
                link.href = "discussion.html";
                link.textContent = "Enter Discussion Room";

                card.append(heading, description, category, link);

                debateList.appendChild(card);

            });

        }

        displayDebates();

    }



    document.addEventListener("click", function (event) {

        const button = event.target.closest("[data-vote-id] button");

        if (!button) return;

        const card = button.closest("[data-vote-id]");

        const debateId = card.dataset.voteId;

        const position = button.textContent.trim().toLowerCase();

        if (position !== "agree" && position !== "disagree") {
            return;
        }

        const votes = getData(STORAGE.votes);

        let debateVote = votes.find(function (vote) {
            return vote.id === debateId;
        });

        if (!debateVote) {

            debateVote = {
                id: debateId,
                agree: 0,
                disagree: 0
            };

            votes.push(debateVote);

        }

        if (button.dataset.selected === "true") {
            notify("You have already voted in this session.");
            return;
        }

        debateVote[position]++;

        saveData(STORAGE.votes, votes);

        button.dataset.selected = "true";

        const results = card.querySelector("[data-vote-results]");

        if (results) {
            results.textContent =
                "Agree: " + debateVote.agree +
                " | Disagree: " + debateVote.disagree;
        }

        notify("Your vote has been recorded!");

    });



    document.querySelectorAll("[data-vote-id]").forEach(function (card) {

        const debateId = card.dataset.voteId;

        const votes = getData(STORAGE.votes);

        const debateVote = votes.find(function (vote) {
            return vote.id === debateId;
        });

        if (debateVote) {

            const results = card.querySelector("[data-vote-results]");

            if (results) {
                results.textContent =
                    "Agree: " + debateVote.agree +
                    " | Disagree: " + debateVote.disagree;
            }

        }

    });



    const argumentForm = document.querySelector("[data-argument-form]");

    const argumentList = document.querySelector("[data-argument-list]");

    if (argumentForm && argumentList) {

        function displayArguments() {

            argumentList.innerHTML = "";

            const argumentsList = getData(STORAGE.arguments);

            argumentsList.forEach(function (argument) {

                const card = document.createElement("article");

                card.className = "content-card";

                const heading = document.createElement("h3");
                heading.textContent = argument.title;

                const position = document.createElement("p");
                position.textContent = "Position: " + argument.position;

                const description = document.createElement("p");
                description.textContent = argument.argument;

                const participant = document.createElement("p");
                participant.textContent = "Posted by: " + argument.participant;

                card.append(heading, position, description, participant);

                argumentList.appendChild(card);

            });

        }

        displayArguments();

        argumentForm.addEventListener("submit", function (event) {

            event.preventDefault();

            const formData = new FormData(argumentForm);

            const participant = formData.get("participant").trim();
            const position = formData.get("position");
            const title = formData.get("title").trim();
            const argumentText = formData.get("argument").trim();

            if (!participant || !title || !argumentText) {
                notify("Please complete all argument fields.");
                return;
            }

            const argumentsList = getData(STORAGE.arguments);

            argumentsList.push({
                participant: participant,
                position: position,
                title: title,
                argument: argumentText,
                createdAt: new Date().toISOString()
            });

            saveData(STORAGE.arguments, argumentsList);

            argumentForm.reset();

            displayArguments();

            notify("Your argument has been submitted!");

        });

    }



    const leaderboard = document.querySelector("[data-leaderboard]");

    if (leaderboard) {

        const votes = getData(STORAGE.votes);

        leaderboard.innerHTML = "";

        const heading = document.createElement("h3");
        heading.textContent = "Debate Voting Statistics";

        leaderboard.appendChild(heading);

        if (votes.length === 0) {

            const message = document.createElement("p");
            message.textContent = "No votes have been recorded yet.";

            leaderboard.appendChild(message);

        } else {

            votes.forEach(function (vote) {

                const item = document.createElement("p");

                item.textContent =
                    vote.id + " — Agree: " + vote.agree +
                    ", Disagree: " + vote.disagree;

                leaderboard.appendChild(item);

            });

        }

    }


    console.log("OpenFloor JavaScript loaded successfully!");

});
