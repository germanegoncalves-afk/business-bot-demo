const chatBox = document.getElementById("chat-box");
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");
const quickButtons = document.querySelectorAll("[data-quick-message]");

const history = [];
let isSending = false;

const DOUBLE_CHECK_SVG = `
  <svg class="w-3.5 h-3.5 inline-block text-sky-600 ml-1" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true">
    <path stroke-linecap="round" stroke-linejoin="round" d="M2 12.5l4.5 4.5L15 7.5M8.5 12.5l4.5 4.5L21.5 7.5" />
  </svg>
`;

function getTimeLabel() {
    return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
    });
}

function setLoadingState(loading) {
    isSending = loading;
    sendBtn.disabled = loading;
    quickButtons.forEach((button) => {
        button.disabled = loading;
    });
}

function appendMessage(text, isUser) {
    const bubble = document.createElement("div");
    const time = getTimeLabel();

    if (isUser) {
        bubble.className =
            "self-end bg-[#dcf8c6] text-stone-900 text-sm px-3.5 py-2 rounded-xl rounded-tr-none max-w-[85%] shadow-sm";
        bubble.innerHTML = `
      <p class="break-words"></p>
      <div class="text-[10px] text-stone-500 flex items-center justify-end mt-1">
        <span>${time}</span>${DOUBLE_CHECK_SVG}
      </div>
    `;
    } else {
        bubble.className =
            "self-start bg-white text-stone-800 text-sm px-3.5 py-2 rounded-xl rounded-tl-none max-w-[85%] shadow-sm";
        bubble.innerHTML = `
      <p class="break-words whitespace-pre-line"></p>
      <div class="text-[10px] text-stone-400 text-right mt-1">${time}</div>
    `;
    }

    bubble.querySelector("p").textContent = text;
    chatBox.appendChild(bubble);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage(text) {
    const cleanText = text.trim();
    if (!cleanText || isSending) return;

    appendMessage(cleanText, true);
    userInput.value = "";
    setLoadingState(true);

    try {
        const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: cleanText, history }),
        });

        const data = await res.json();
        const reply =
            data.reply || data.error || "Ocurrió un error. Por favor, intenta de nuevo.";

        appendMessage(reply, false);

        if (res.ok && data.reply) {
            history.push(
                { role: "user", text: cleanText },
                { role: "model", text: reply }
            );
        }
    } catch {
        appendMessage("Error de conexión. Por favor, intenta de nuevo.", false);
    } finally {
        setLoadingState(false);
        userInput.focus();
    }
}

quickButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const message = button.dataset.quickMessage;
        if (message) {
            sendMessage(message);
        }
    });
});

chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(userInput.value);
});
