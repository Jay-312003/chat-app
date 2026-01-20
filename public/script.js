const socket = io();

const form = document.getElementById("chat-form");
const nameInput = document.getElementById("name");
const messageInput = document.getElementById("message");
const messagesDiv = document.getElementById("messages");

let joined = false;

function addMessage(data) {
  const div = document.createElement("div");

  if (data.system) {
    div.className = "system";
    div.innerText = data.message;
  } else {
    div.className = "message";
    const time = new Date(data.time).toLocaleTimeString();
    div.innerHTML = `<b>${data.name}</b> <span class="time">${time}</span><br>${data.message}`;
  }

  messagesDiv.appendChild(div);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = nameInput.value.trim();
  const message = messageInput.value.trim();

  if (!name || !message) return;

  if (!joined) {
    socket.emit("join", name);
    joined = true;
    nameInput.disabled = true;
  }

  socket.emit("chat", {
    name,
    message,
    time: new Date(),
  });

  messageInput.value = "";
});

socket.on("chat", (data) => {
  addMessage(data);
});

socket.on("previousMessages", (messages) => {
  messages.forEach(addMessage);
});