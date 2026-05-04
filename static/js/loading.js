let loadingLinks = document.querySelectorAll(".loading-link");
let loadingScreen = document.getElementById("loading-screen");
let loadingTitle = document.getElementById("loading-title");

for (let i = 0; i < loadingLinks.length; i++) {
    loadingLinks[i].addEventListener("click", function (event) {
        event.preventDefault();

        let nextPage = this.href;
        let gameName = this.dataset.game;

        if (!gameName) {
            gameName = "game";
        }

        loadingTitle.innerText = "Loading " + gameName + "...";
        loadingScreen.classList.add("active");

        setTimeout(function () {
            window.location.href = nextPage;
        }, 2000);
    });
}