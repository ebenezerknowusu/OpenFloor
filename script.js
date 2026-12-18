document.addEventListener("DOMContentLoaded", function () {


    const STORAGE = {
        debates: "openfloorDebates",
        votes: "openfloorVotes",
        userVotes: "openfloorUserVotes",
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



    function updateVoteDisplay(card) {
        const debateId = card.dataset.voteId;
        const votes = getData(STORAGE.votes);
        const userVotes = getData(STORAGE.userVotes);

        let debateVote = votes.find(function (vote) {
            return vote.id === debateId;
        });

        if (!debateVote) {
            debateVote = {
                id: debateId,
                agree: 0,
                disagree: 0
            };
        }

        const results = card.querySelector("[data-vote-results]");

        if (results) {
            results.textContent =
                "Agree: " + debateVote.agree +
                " | Disagree: " + debateVote.disagree;
        }

        const previousVote = userVotes.find(function (vote) {
            return vote.id === debateId;
        });

        if (previousVote) {
            card.querySelectorAll("button").forEach(function (button) {
                button.disabled = true;

                if (button.textContent.trim().toLowerCase() === previousVote.position) {
                    button.dataset.selected = "true";
                }
            });
        }
    }

    

    const debateForm = document.querySelector("[data-create-debate]");

    if (debateForm) {

        debateForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const formData = new FormData(debateForm);

            const topic = String(formData.get("topic") || "").trim();
            const category = String(formData.get("category") || "");
            const description = String(formData.get("description") || "").trim();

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



    const debateList = document.querySelector("[data-debate-list]");

    if (debateList) {

        function displayDebates() {

            debateList.replaceChildren();

            const debates = getData(STORAGE.debates);

            debates.forEach(function (debate) {

                const card = document.createElement("article");

                card.className = "content-card";
                card.dataset.createdDebate = debate.id;
                card.dataset.voteId = debate.id;
                card.dataset.category = debate.category;

                const heading = document.createElement("h3");
                heading.textContent = debate.title;

                const description = document.createElement("p");
                description.textContent = debate.description;

                const category = document.createElement("p");
                category.textContent = "Category: " + debate.category;

                const voteArea = document.createElement("div");
                voteArea.className = "vote-area";

                const agreeButton = document.createElement("button");
                agreeButton.type = "button";
                agreeButton.textContent = "Agree";

                const disagreeButton = document.createElement("button");
                disagreeButton.type = "button";
                disagreeButton.textContent = "Disagree";

                voteArea.append(agreeButton, disagreeButton);

                const results = document.createElement("p");
                results.dataset.voteResults = "";
                results.textContent = "Agree: 0 | Disagree: 0";

                const linkParagraph = document.createElement("p");
                const link = document.createElement("a");

                link.href = "discussion.html";
                link.textContent = "Enter Discussion Room";

                linkParagraph.appendChild(link);

                card.append(
                    heading,
                    description,
                    category,
                    voteArea,
                    results,
                    linkParagraph
                );

                debateList.appendChild(card);

                updateVoteDisplay(card);

            });

        }

        displayDebates();

    }



    const searchInput = document.querySelector("[data-debate-search]");
    const categoryFilter = document.querySelector("[data-category-filter]");

    function filterDebates() {

        const searchText = searchInput
            ? searchInput.value.toLowerCase().trim()
            : "";

        const selectedCategory = categoryFilter
            ? categoryFilter.value.toLowerCase()
            : "all";

        const debateCards = document.querySelectorAll(
            "[data-vote-id], [data-created-debate]"
        );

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



    document.addEventListener("click", function (event) {

        const button = event.target.closest("[data-vote-id] button");

        if (!button) return;

        const card = button.closest("[data-vote-id]");
        const debateId = card.dataset.voteId;

        const position = button.textContent.trim().toLowerCase();

        if (position !== "agree" && position !== "disagree") {
            return;
        }

        const userVotes = getData(STORAGE.userVotes);

        const previousVote = userVotes.find(function (vote) {
            return vote.id === debateId;
        });

        if (previousVote) {
            notify("You have already voted on this debate.");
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

        debateVote[position]++;

        userVotes.push({
            id: debateId,
            position: position
        });

        saveData(STORAGE.votes, votes);
        saveData(STORAGE.userVotes, userVotes);

        updateVoteDisplay(card);

        notify("Your vote has been recorded!");

    });



    document.querySelectorAll("[data-vote-id]").forEach(function (card) {
        updateVoteDisplay(card);
    });


    
    const argumentForm = document.querySelector("[data-argument-form]");
    const argumentList = document.querySelector("[data-argument-list]");

    if (argumentForm && argumentList) {

        function displayArguments() {

            argumentList.replaceChildren();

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

            const participant = String(formData.get("participant") || "").trim();
            const position = String(formData.get("position") || "");
            const title = String(formData.get("title") || "").trim();
            const argumentText = String(formData.get("argument") || "").trim();

            if (!participant || !position || !title || !argumentText) {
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

        leaderboard.replaceChildren();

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
