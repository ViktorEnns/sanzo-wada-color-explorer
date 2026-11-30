export function createToastController(els) {
  let toastTimeout = null;
  return function showToast(message, hexColor = '#1C1A18') {
    els.toastMessage.textContent = message;
    els.toastSwatch.style.backgroundColor = hexColor;
    els.toast.classList.remove('opacity-0', 'translate-y-2');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      els.toast.classList.add('opacity-0', 'translate-y-2');
    }, 2200);
  };
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}
