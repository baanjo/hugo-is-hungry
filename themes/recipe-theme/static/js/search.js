document.addEventListener("DOMContentLoaded", () => {
    const input = document.getElementById("searchInput");
    const buttons = document.querySelectorAll(".category-menu button");
    const container = document.getElementById("recipeContainer");
    const cards = Array.from(container.querySelectorAll(".card"));
    const noResults = document.getElementById("noResults");
    let category = "all";
    let fuse;
    let timer;

    function search(words) {
        if (!words.length) return cards;
        if (!fuse) {
            return cards.filter(card => words.some(word =>
                card.querySelector("h2").textContent.toLowerCase().includes(word)));
        }

        const scores = new Map();
        for (const word of words) {
            for (const { refIndex, score } of fuse.search(word)) {
                scores.set(refIndex, (scores.get(refIndex) ?? 1) * score);
            }
        }
        return Array.from(scores)
            .filter(([, score]) => score < 0.85)
            .sort((a, b) => a[1] - b[1])
            .map(([index]) => cards[index]);
    }

    function render() {
        clearTimeout(timer);
        const words = input.value.toLowerCase().split(/\s+/).filter(word => word.length >= 2);
        const matches = search(words).filter(card =>
            category === "all" || card.dataset.category.split(" ").includes(category));
        const visible = new Set(matches);
        for (const card of cards) {
            if (card.hidden === visible.has(card)) card.hidden = !visible.has(card);
        }

        // Keep keyboard navigation in relevance order without moving unchanged cards.
        let next = container.firstElementChild;
        for (const card of matches) {
            while (next?.hidden) next = next.nextElementSibling;
            if (card !== next) container.insertBefore(card, next);
            next = card.nextElementSibling;
        }
        noResults.style.display = matches.length ? "none" : "block";
    }

    function selectCategory(value) {
        category = Array.from(buttons).some(button => button.dataset.category === value) ? value : "all";
        for (const button of buttons) {
            const selected = button.dataset.category === category;
            button.classList.toggle("selected", selected);
            button.setAttribute("aria-pressed", String(selected));
        }
    }

    const storageKey = "recipe-search:" + location.pathname;
    let saved = history.state?.recipeSearch;
    if (location.hash === "#results") {
        try {
            saved ??= JSON.parse(sessionStorage.getItem(storageKey));
        } catch {
            // Storage can be disabled.
        }
        history.replaceState(history.state, "", location.pathname + location.search);
    }
    if (saved) {
        input.value = saved.query;
        selectCategory(saved.category);
    }

    window.addEventListener("pagehide", () => {
        const recipeSearch = { query: input.value, category, scrollY: window.scrollY };
        history.replaceState({ ...history.state, recipeSearch }, "");
        try {
            sessionStorage.setItem(storageKey, JSON.stringify(recipeSearch));
        } catch {
            // Browser Back still has the history entry.
        }
    });

    for (const button of buttons) {
        button.addEventListener("click", () => {
            saved = null;
            selectCategory(button.dataset.category);
            render();
        });
    }

    input.addEventListener("input", () => {
        saved = null;
        clearTimeout(timer);
        timer = setTimeout(render, 150);
    });
    render();

    async function loadIndex() {
        if (!window.Fuse) return;
        const response = await fetch(container.dataset.index);
        if (!response.ok) throw new Error(response.statusText);
        const entries = await response.json();
        if (entries.length !== cards.length) throw new Error("Recipe index mismatch");
        fuse = new Fuse(entries, {
            keys: [
                { name: "title", weight: 1 },
                { name: "summary", weight: 0.5 },
                { name: "content", weight: 0.5 }
            ],
            threshold: 0.2,
            ignoreLocation: true,
            minMatchCharLength: 2,
            includeScore: true,
            findAllMatches: true
        });
        if (input.value) render();
    }

    function restoreScroll() {
        if (saved) window.scrollTo(0, saved.scrollY);
        saved = null;
    }

    if (!input.value) restoreScroll();
    loadIndex()
        .catch(error => console.warn("Using title search only", error))
        .finally(restoreScroll);
});
