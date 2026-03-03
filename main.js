let contacts = JSON.parse(localStorage.getItem("contacts")) || [];
let editId = null;
let currentView = "all";
let sortOrder = "asc";

function saveContact() {

    let name = document.getElementById("name").value.trim();
    let mobile = document.getElementById("mobile").value.trim();
    let email = document.getElementById("email").value.trim();
    let photoInput = document.getElementById("photo");

    if (name === "" || mobile === "") {
        alert("Name and Mobile are required");
        return;
    }

    if (isNaN(mobile)) {
        alert("Mobile must be numeric");
        return;
    }

    if (photoInput.files.length > 0) {

        let reader = new FileReader();

        reader.onload = function (e) {
            saveContactData(e.target.result);
        };

        reader.readAsDataURL(photoInput.files[0]);

    } else {

        saveContactData(null);
    }
}


function saveContactData(photoData) {

    let name = document.getElementById("name").value.trim();
    let mobile = document.getElementById("mobile").value.trim();
    let email = document.getElementById("email").value.trim();

    if (editId === null) {

        let contact = {
            id: Date.now(),
            name: name,
            mobile: mobile,
            email: email,
            photo: photoData,
            isFavourite: false
        };

        contacts.push(contact);

    } else {

        contacts = contacts.map(function(contact) {

            if (contact.id === editId) {

                contact.name = name;
                contact.mobile = mobile;
                contact.email = email;

                if (photoData) {
                    contact.photo = photoData;
                }
            }

            return contact;
        });

        editId = null;
    }

    localStorage.setItem("contacts", JSON.stringify(contacts));

    renderContacts();
    updateRecentContacts();
    closeModal();

    document.getElementById("name").value = "";
    document.getElementById("mobile").value = "";
    document.getElementById("email").value = "";
    document.getElementById("photo").value = "";
}

function renderContacts() {

    let contactList = document.getElementById("contactList");
    contactList.innerHTML = "";

    let displayData = contacts;

    if (currentView === "fav") {
        displayData = contacts.filter(c => c.isFavourite);
    }

   
    displayData.sort(function(a, b) {
        if (sortOrder === "asc") {
            return a.name.localeCompare(b.name);
        } else {
            return b.name.localeCompare(a.name);
        }
    });

    document.getElementById("totalCount").innerText =
        displayData.length + " Contacts";

    if (displayData.length === 0) {
        contactList.innerHTML = "<p>No contacts available</p>";
        return;
    }

    let grouped = {};

    displayData.forEach(function(contact) {

        let firstLetter = contact.name.charAt(0).toUpperCase();

        if (!grouped[firstLetter]) {
            grouped[firstLetter] = [];
        }

        grouped[firstLetter].push(contact);
    });

    for (let letter in grouped) {

        contactList.innerHTML += `
            <div class="letter-heading">${letter}</div>
        `;

        grouped[letter].forEach(function(contact) {
            contactList.innerHTML += createContactCard(contact);
        });
    }
}

function createContactCard(contact) {

    return `
        <div class="contact-card">

            <div class="contact-left">

                <div class="avatar">
                    ${
                        contact.photo
                        ? `<img src="${contact.photo}" class="profile-img">`
                        : contact.name.charAt(0).toUpperCase()
                    }
                </div>

                <div class="contact-info">
                    <div class="name-row">
                        <span class="contact-name">${contact.name}</span>
                        <span class="call-icon">📞</span>
                    </div>

                    <div class="contact-email">
                        ${contact.email || ""}
                    </div>
                </div>

            </div>

            <div class="contact-right">
                <div>${contact.mobile}</div>

                <span 
                    class="star ${contact.isFavourite ? 'fav-active' : ''}" 
                    onclick="toggleFavourite(${contact.id})">
                    ${contact.isFavourite ? "★" : "☆"}
                </span>

                <span onclick="editContact(${contact.id})" style="cursor:pointer;">✏</span>
                <span onclick="deleteContact(${contact.id})" style="cursor:pointer;">🗑</span>
            </div>

        </div>
    `;
}

function deleteContact(id) {

    contacts = contacts.filter(c => c.id !== id);

    localStorage.setItem("contacts", JSON.stringify(contacts));

    renderContacts();
    updateRecentContacts();
}

function editContact(id) {

    let contact = contacts.find(c => c.id === id);

    document.getElementById("name").value = contact.name;
    document.getElementById("mobile").value = contact.mobile;
    document.getElementById("email").value = contact.email;

    editId = id;
    openAddForm();
}

function toggleFavourite(id) {

    contacts = contacts.map(function(contact) {
        if (contact.id === id) {
            contact.isFavourite = !contact.isFavourite;
        }
        return contact;
    });

    localStorage.setItem("contacts", JSON.stringify(contacts));

    renderContacts();
}

function searchContacts() {

    let searchValue = document.getElementById("search").value.toLowerCase();

    let filtered = contacts.filter(function(contact) {
        return (
            contact.name.toLowerCase().includes(searchValue) ||
            contact.mobile.includes(searchValue) ||
            (contact.email && contact.email.toLowerCase().includes(searchValue))
        );
    });

    let contactList = document.getElementById("contactList");
    contactList.innerHTML = "";

    document.getElementById("totalCount").innerText =
        filtered.length + " Contacts";

    if (filtered.length === 0) {
        contactList.innerHTML = "<p>No contacts found</p>";
        return;
    }

    let grouped = {};

    filtered.forEach(function(contact) {

        let firstLetter = contact.name.charAt(0).toUpperCase();

        if (!grouped[firstLetter]) {
            grouped[firstLetter] = [];
        }

        grouped[firstLetter].push(contact);
    });

    for (let letter in grouped) {

        contactList.innerHTML += `
            <div class="letter-heading">${letter}</div>
        `;

        grouped[letter].forEach(function(contact) {
            contactList.innerHTML += createContactCard(contact);
        });
    }
}

function showAllContacts() {
    currentView = "all";
    document.getElementById("allTab").classList.add("active-tab");
    document.getElementById("favTab").classList.remove("active-tab");
    renderContacts();
}

function showFavouriteContacts() {
    currentView = "fav";
    document.getElementById("favTab").classList.add("active-tab");
    document.getElementById("allTab").classList.remove("active-tab");
    renderContacts();
}

function sortAZ() {
    sortOrder = "asc";
    renderContacts();
}

function sortZA() {
    sortOrder = "desc";
    renderContacts();
}

function openAddForm() {
    document.getElementById("contactModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("contactModal").style.display = "none";
}

function updateRecentContacts() {

    let recentDiv = document.getElementById("recentContacts");
    recentDiv.innerHTML = "";

    let recent = contacts.slice(-5).reverse();

    recent.forEach(function(contact) {
        recentDiv.innerHTML += `<div>${contact.name}</div>`;
    });
}

renderContacts();
updateRecentContacts();