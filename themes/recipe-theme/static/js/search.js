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

    for (const button of buttons) {
        button.addEventListener("click", () => {
            category = button.dataset.category;
            for (const option of buttons) {
                option.classList.toggle("selected", option === button);
                option.setAttribute("aria-pressed", String(option === button));
            }
            render();
        });
    }

    input.addEventListener("input", () => {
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

    loadIndex().catch(error => console.warn("Using title search only", error));
});
