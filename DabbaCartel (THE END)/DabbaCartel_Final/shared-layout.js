document.addEventListener("DOMContentLoaded", function () {
    const sidebar = document.querySelector(".sidebar");
    const buttons = document.querySelectorAll(".menu-button, .menu-btn");
    const mobileQuery = window.matchMedia("(max-width: 700px)");

    if (!sidebar || buttons.length === 0) return;

    if (!sidebar.id) sidebar.id = "app-sidebar";

    function setExpanded(expanded) {
        buttons.forEach(function (button) {
            button.setAttribute("aria-controls", sidebar.id);
            button.setAttribute("aria-expanded", String(expanded));
        });
    }

    function resetForViewport() {
        sidebar.classList.remove("show", "sidebar-hidden");
        document.body.classList.remove("sidebar-collapsed");
        setExpanded(!mobileQuery.matches);
    }

    setExpanded(!mobileQuery.matches);

    buttons.forEach(function (button) {
        button.addEventListener("click", function () {
            if (mobileQuery.matches) {
                sidebar.classList.toggle("show");
                setExpanded(sidebar.classList.contains("show"));
            } else {
                const collapsed = document.body.classList.toggle("sidebar-collapsed");
                setExpanded(!collapsed);
            }
        });
    });

    mobileQuery.addEventListener("change", resetForViewport);
});
