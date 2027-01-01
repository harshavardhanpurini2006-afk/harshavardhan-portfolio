const form = document.getElementById("contactForm");
const statusText = document.getElementById("status");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(form));

    statusText.textContent = "Sending...";

    try {
        const response = await fetch("/api/contact", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            throw new Error("Message could not be saved.");
        }

        statusText.textContent = "Message saved successfully!";
        form.reset();
    } catch (error) {
        statusText.textContent = error.message;
    }
});