let hideTimer: number | undefined;

export function showToast(message: string): void {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  if (hideTimer !== undefined) {
    window.clearTimeout(hideTimer);
  }

  hideTimer = window.setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}
