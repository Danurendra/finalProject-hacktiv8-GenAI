const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const conversationHistory = [];

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });
  input.value = '';

  const thinkingMessage = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversation: conversationHistory,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to get response from server.');
    }

    const data = await response.json();

    if (data.result) {
      updateMessage(thinkingMessage, data.result);
      conversationHistory.push({ role: 'model', text: data.result });
    } else {
      updateMessage(thinkingMessage, 'Sorry, no response received.');
    }
  } catch (error) {
    console.error('Error:', error);
    updateMessage(thinkingMessage, 'Failed to get response from server.');
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  
  // Base Tailwind classes for the gritty theme
  let classes = ['px-5', 'py-3', 'rounded-2xl', 'max-w-[85%]', 'break-words', 'shadow-md', 'text-sm', 'md:text-base'];

  if (sender === 'user') {
    // User: Neutral dark gray, aligned right
    classes.push('bg-zinc-700', 'text-white', 'self-end', 'rounded-tr-sm');
  } else {
    // Bot (Apex): Darker zinc with a red border, aligned left
    classes.push('bg-zinc-800', 'border', 'border-zinc-700', 'border-l-2', 'border-l-red-600', 'text-zinc-200', 'self-start', 'rounded-tl-sm');
  }

  msg.classList.add(...classes);
  msg.innerHTML = formatMessage(text);
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  
  return msg;
}

function updateMessage(messageElement, newText) {
  messageElement.innerHTML = formatMessage(newText);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function formatMessage(text) {
    // Convert markdown-like lists and bolding to HTML
    let formattedText = text.replace(/\*\s\*\*(.*?)\*\*/g, '<li><strong>$1</strong>');
    formattedText = formattedText.replace(/\*\s(.*?):/g, '<li><strong>$1:</strong>');
    
    // Replace newlines with <br> for better formatting
    formattedText = formattedText.replace(/\n/g, '<br>');

    // Check if the text contains list items, and if so, wrap with <ul>
    if (formattedText.includes('<li>')) {
        formattedText = '<ul>' + formattedText + '</ul>';
    }

    return formattedText;
}

