
// Day 6: filter menu cards by category without reloading the page.
document.addEventListener("DOMContentLoaded", () => {
    const filterButtons = document.querySelectorAll(".menu-filter");
    const menuCards = document.querySelectorAll(".menu-card[data-category]");
    const status = document.getElementById("filter-status");

    if (filterButtons.length && menuCards.length) {
        function applyMenuFilter(category) {
            let visibleCount = 0;
            menuCards.forEach((card) => {
                const shouldShow = category === "all" || card.dataset.category === category;
                card.hidden = !shouldShow;
                if (shouldShow) visibleCount += 1;
            });
            filterButtons.forEach((button) => {
                const isActive = button.dataset.filter === category;
                button.classList.toggle("is-active", isActive);
                button.setAttribute("aria-pressed", String(isActive));
            });
            const categoryName = category === "all" ? "all" : category.toLowerCase();
            status.textContent = category === "all"
                ? `Showing all ${visibleCount} menu items.`
                : `Showing ${visibleCount} ${categoryName} menu item${visibleCount === 1 ? "" : "s"}.`;
        }
        filterButtons.forEach((button) => {
            button.addEventListener("click", () => applyMenuFilter(button.dataset.filter));
        });
        applyMenuFilter("all");
    }

    // Day 7: client-side table booking validation (practice only; no data is sent).
    const form = document.getElementById("booking-form");
    if (!form) return;

    const fields = {
        name: document.getElementById("booking-name"),
        phone: document.getElementById("booking-phone"),
        date: document.getElementById("booking-date"),
        guests: document.getElementById("booking-guests")
    };
    const confirmation = document.getElementById("booking-confirmation");

    // Use the visitor's local calendar date as the earliest allowed date.
    const localToday = new Date();
    const todayString = [
        localToday.getFullYear(),
        String(localToday.getMonth() + 1).padStart(2, "0"),
        String(localToday.getDate()).padStart(2, "0")
    ].join("-");
    fields.date.min = todayString;

    const errorElements = {
        name: document.getElementById("name-error"),
        phone: document.getElementById("phone-error"),
        date: document.getElementById("date-error"),
        guests: document.getElementById("guests-error")
    };

    function showError(key, message) {
        fields[key].classList.toggle("has-error", Boolean(message));
        fields[key].setAttribute("aria-invalid", message ? "true" : "false");
        errorElements[key].textContent = message;
    }

    function validate() {
        let valid = true;
        const name = fields.name.value.trim();
        const phone = fields.phone.value.trim();
        const digits = phone.replace(/\D/g, "");
        const date = fields.date.value;
        const guestsValue = fields.guests.value.trim();
        const guests = Number(guestsValue);

        const errors = {
            name: name.length < 2 ? "Please enter your name (at least 2 characters)." : "",
            phone: (digits.length < 10 || digits.length > 15 || !/^[+\d\s().-]+$/.test(phone))
                ? "Please enter a valid phone number with 10–15 digits." : "",
            date: !date ? "Please choose a booking date." : (date < todayString ? "Please choose today or a future date." : ""),
            guests: (!guestsValue || !Number.isInteger(guests) || guests < 1 || guests > 12)
                ? "Please enter a whole number from 1 to 12." : ""
        };

        Object.keys(errors).forEach((key) => {
            showError(key, errors[key]);
            if (errors[key]) valid = false;
        });
        return valid;
    }

    Object.keys(fields).forEach((key) => {
        fields[key].addEventListener("input", () => {
            if (fields[key].getAttribute("aria-invalid") === "true") {
                // Re-check the complete form so the inline message clears when corrected.
                validate();
            }
        });
        fields[key].addEventListener("change", () => {
            if (fields[key].getAttribute("aria-invalid") === "true") validate();
        });
    });

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        confirmation.hidden = true;
        if (!validate()) {
            const firstInvalid = form.querySelector('[aria-invalid="true"]');
            if (firstInvalid) firstInvalid.focus();
            return;
        }

        const name = fields.name.value.trim();
        const phone = fields.phone.value.trim();
        const date = fields.date.value;
        const guests = Number(fields.guests.value);
        const note = document.getElementById("booking-note").value.trim();

        const formattedDate = new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
            year: "numeric", month: "long", day: "numeric"
        });
        confirmation.innerHTML = "";
        const heading = document.createElement("h3");
        heading.textContent = "Your booking details look good!";
        const summary = document.createElement("p");
        summary.textContent = `${name}, your practice booking is for ${guests} guest${guests === 1 ? "" : "s"} on ${formattedDate}.`;
        const contact = document.createElement("p");
        contact.textContent = `Phone: ${phone}`;
        confirmation.append(heading, summary, contact);
        if (note) {
            const noteLine = document.createElement("p");
            noteLine.textContent = `Note: ${note}`;
            confirmation.append(noteLine);
        }
        const practiceNote = document.createElement("p");
        practiceNote.textContent = "Practice only — nothing has been sent to the restaurant.";
        confirmation.append(practiceNote);
        confirmation.hidden = false;
        confirmation.focus?.();
    });
});
