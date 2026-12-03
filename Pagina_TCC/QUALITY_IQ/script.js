const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");
const previousButton = document.querySelector("#prev-tab");
const nextButton = document.querySelector("#next-tab");
const tabCounter = document.querySelector("#tab-counter");
const progressFill = document.querySelector("#progress-fill");

const tabNames = ["demanda", "solucao", "beneficios"];
let currentTab = 0;

function showTab(index) {
    currentTab = index;

    tabButtons.forEach((button, buttonIndex) => {
        const isActive = buttonIndex === currentTab;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-selected", isActive);
        button.tabIndex = isActive ? 0 : -1;
    });

    tabPanels.forEach((panel, panelIndex) => {
        const isActive = panelIndex === currentTab;

        panel.hidden = !isActive;
        panel.classList.toggle("active", isActive);
    });

    previousButton.disabled = currentTab === 0;

    if (currentTab === tabNames.length - 1) {
        nextButton.textContent = "Voltar ao início das etapas";
    } else {
        nextButton.textContent = "Próxima etapa →";
    }

    tabCounter.textContent = `Etapa ${currentTab + 1} de ${tabNames.length}`;
    progressFill.style.width = `${((currentTab + 1) / tabNames.length) * 100}%`;
}

tabButtons.forEach((button, index) => {
    button.addEventListener("click", () => showTab(index));
});

previousButton.addEventListener("click", () => {
    if (currentTab > 0) {
        showTab(currentTab - 1);
    }
});

nextButton.addEventListener("click", () => {
    const nextIndex = (currentTab + 1) % tabNames.length;
    showTab(nextIndex);
});

// Permite trocar de aba pelas setas do teclado.
tabButtons.forEach((button, index) => {
    button.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
            event.preventDefault();
            const nextIndex = (index + 1) % tabNames.length;
            showTab(nextIndex);
            tabButtons[nextIndex].focus();
        }

        if (event.key === "ArrowLeft") {
            event.preventDefault();
            const previousIndex = (index - 1 + tabNames.length) % tabNames.length;
            showTab(previousIndex);
            tabButtons[previousIndex].focus();
        }
    });
});

showTab(0);
