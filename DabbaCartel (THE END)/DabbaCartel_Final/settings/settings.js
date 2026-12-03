document.addEventListener("DOMContentLoaded", function () {


    /* =========================================
       MOBILE SIDEBAR
    ========================================= */

    const menuButton =
        document.querySelector(".menu-button");

    const sidebar =
        document.querySelector(".sidebar");


    if (menuButton) {

        menuButton.addEventListener("click", function () {

            sidebar.classList.toggle("show");

        });

    }



    /* =========================================
       HELP CENTRE
    ========================================= */

    const helpCentre = document.getElementById("helpCentre");

    if (helpCentre) {
        helpCentre.addEventListener("click", function (event) {
            event.preventDefault();
            const message = "Welcome to DabbaCartel Help Centre.\n\n" +
                "For assistance with food listings, bookings, messages or account settings, please connect with fellow community coordinators or email support@dabbacartel.org.";
            if (window.DabbaCartel && window.DabbaCartel.showInfoModal) {
                window.DabbaCartel.showInfoModal("Help Centre", message, "info");
            } else if (window.DabbaCartel && window.DabbaCartel.showToast) {
                window.DabbaCartel.showToast(message, "info");
            }
        });
    }

    /* =========================================
       PRIVACY POLICY
    ========================================= */

    const privacyPolicy = document.getElementById("privacyPolicy");

    if (privacyPolicy) {
        privacyPolicy.addEventListener("click", function (event) {
            event.preventDefault();
            const message = "DabbaCartel values your privacy and security.\n\n" +
                "Your information is strictly used for coordinating food donations, pickups, and volunteer deliveries. We never sell or share your personal data with third parties.";
            if (window.DabbaCartel && window.DabbaCartel.showInfoModal) {
                window.DabbaCartel.showInfoModal("Privacy Policy", message, "info");
            } else if (window.DabbaCartel && window.DabbaCartel.showToast) {
                window.DabbaCartel.showToast(message, "info");
            }
        });
    }

    /* =========================================
       TERMS & CONDITIONS
    ========================================= */

    const terms = document.getElementById("termsConditions");

    if (terms) {
        terms.addEventListener("click", function (event) {
            event.preventDefault();
            const message = "Terms & Conditions\n\n" +
                "By using DabbaCartel, you agree to:\n" +
                "• List only clean, safe, and edible surplus food\n" +
                "• Respect pickup arrangements and timestamps\n" +
                "• Support zero food waste in our community\n" +
                "• Engage respectfully with donors, volunteers, and NGOs.";
            if (window.DabbaCartel && window.DabbaCartel.showInfoModal) {
                window.DabbaCartel.showInfoModal("Terms & Conditions", message, "info");
            } else if (window.DabbaCartel && window.DabbaCartel.showToast) {
                window.DabbaCartel.showToast(message, "info");
            }
        });
    }



    /* =========================================
       EMAIL NOTIFICATION
    ========================================= */

    const emailToggle =
        document.getElementById("emailNotification");


    if (emailToggle) {

        emailToggle.addEventListener("change", function () {

            if (this.checked) {

                console.log(
                    "Email notifications enabled"
                );

            } else {

                console.log(
                    "Email notifications disabled"
                );

            }

        });

    }



    /* =========================================
       SMS NOTIFICATION
    ========================================= */

    const smsToggle =
        document.getElementById("smsNotification");


    if (smsToggle) {

        smsToggle.addEventListener("change", function () {

            if (this.checked) {

                console.log(
                    "SMS notifications enabled"
                );

            } else {

                console.log(
                    "SMS notifications disabled"
                );

            }

        });

    }

});