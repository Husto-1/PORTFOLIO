
document.addEventListener("DOMContentLoaded", function () {
    const pages = document.querySelectorAll(".tab-content");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const portfolioItems = document.querySelectorAll(".portfolio-item");

    function findPage(pageId) {
        return Array.from(pages).find(function (page) {
            return page.id === pageId;
        });
    }

    function openPage(pageId, updateAddress = true) {
        const selectedPage = findPage(pageId);

        if (!selectedPage) {
            console.warn("Portfolio page not found:", pageId);
            return;
        }

        pages.forEach(function (page) {
            page.classList.remove("active-tab");
            page.setAttribute("aria-hidden", "true");
        });

        selectedPage.classList.add("active-tab");
        selectedPage.setAttribute("aria-hidden", "false");

        document.querySelectorAll(
            ".sidebar-nav a, .icon-nav a"
        ).forEach(function (link) {
            const isActive =
                link.getAttribute("href") === "#" + pageId;

            link.classList.toggle("active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        if (updateAddress && window.location.hash !== "#" + pageId) {
            history.pushState({ page: pageId }, "", "#" + pageId);
        }

        window.scrollTo({
            top: 0,
            behavior: "auto"
        });
    }

    document.addEventListener("click", function (event) {
        if (!(event.target instanceof Element)) {
            return;
        }

        const link = event.target.closest(
            ".sidebar-nav a, .icon-nav a, .nav-link-btn"
        );

        if (!link) {
            return;
        }

        const href = link.getAttribute("href");

        if (!href || !href.startsWith("#")) {
            return;
        }

        const pageId = href.substring(1);

        if (!findPage(pageId)) {
            return;
        }

        event.preventDefault();
        openPage(pageId);
    });

    function handlePageChange() {
        const pageId = window.location.hash.substring(1);

        if (pageId && findPage(pageId)) {
            openPage(pageId, false);
        } else if (findPage("hero")) {
            openPage("hero", false);
        }
    }

    window.addEventListener("popstate", handlePageChange);
    window.addEventListener("hashchange", handlePageChange);

    filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            const selectedFilter = button.dataset.filter;

            filterButtons.forEach(function (filterButton) {
                filterButton.classList.remove("active");
                filterButton.setAttribute("aria-pressed", "false");
            });

            button.classList.add("active");
            button.setAttribute("aria-pressed", "true");

            portfolioItems.forEach(function (item) {
                const category = item.dataset.category;

                const shouldShow =
                    selectedFilter === "all" ||
                    category === selectedFilter;

                item.classList.toggle("hide-item", !shouldShow);
            });
        });
    });

    const contactForm = document.getElementById("contactForm");
    const formStatus = document.getElementById("formStatus");

    if (contactForm) {
        contactForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            if (!contactForm.checkValidity()) {
                contactForm.reportValidity();
                return;
            }

            const submitButton = contactForm.querySelector(
                'button[type="submit"], input[type="submit"]'
            );

            if (submitButton) {
                submitButton.disabled = true;
            }

            if (formStatus) {
                formStatus.textContent = "Sending your message...";
                formStatus.style.color = "#a66b00";
            }

            const formData = new FormData(contactForm);

            const data = {
                name: String(formData.get("name") || "").trim(),
                email: String(formData.get("email") || "").trim(),
                subject: String(formData.get("subject") || "").trim(),
                message: String(formData.get("message") || "").trim()
            };

            try {
                const response = await fetch("/api/contact", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(data)
                });

                const responseText = await response.text();
                let result = {};

                if (responseText) {
                    try {
                        result = JSON.parse(responseText);
                    } catch (error) {
                        throw new Error(
                            "The server returned an invalid response."
                        );
                    }
                }

                if (!response.ok) {
                    throw new Error(
                        result.message ||
                        "Could not send your message. HTTP " + response.status
                    );
                }

                if (result.success === false) {
                    throw new Error(
                        result.message || "Your message could not be saved."
                    );
                }

                if (formStatus) {
                    formStatus.textContent =
                        result.message || "Your message was sent successfully!";
                    formStatus.style.color = "green";
                }

                contactForm.reset();

            } catch (error) {
                if (formStatus) {
                    formStatus.textContent =
                        error.message || "An unknown error occurred.";
                    formStatus.style.color = "red";
                }

                console.error("Contact form error:", error);

            } finally {
                if (submitButton) {
                    submitButton.disabled = false;
                }
            }
        });
    }

    filterButtons.forEach(function (button) {
        button.setAttribute(
            "aria-pressed",
            button.classList.contains("active") ? "true" : "false"
        );
    });

    const initialPage = window.location.hash.substring(1);

    if (initialPage && findPage(initialPage)) {
        openPage(initialPage, false);
    } else if (findPage("hero")) {
        openPage("hero", false);
    } else if (pages.length > 0) {
        openPage(pages[0].id, false);
    }

    console.log("Hussein's Portfolio initialized successfully.");
});
