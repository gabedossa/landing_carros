interface FormFields {
  name: HTMLInputElement;
  email: HTMLInputElement;
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showError(inputEl: HTMLInputElement, errorEl: HTMLElement, message: string): void {
  inputEl.classList.add('error');
  errorEl.textContent = message;
}

function clearError(inputEl: HTMLInputElement, errorEl: HTMLElement): void {
  inputEl.classList.remove('error');
  errorEl.textContent = '';
}

export function initContactForm(): void {
  const form = document.getElementById('contactForm') as HTMLFormElement | null;
  if (!form) return;

  const fields: FormFields = {
    name:  form.querySelector<HTMLInputElement>('#name')!,
    email: form.querySelector<HTMLInputElement>('#email')!,
  };

  const errors = {
    name:  document.getElementById('nameError')  as HTMLElement,
    email: document.getElementById('emailError') as HTMLElement,
  };

  const successMsg = document.getElementById('formSuccess') as HTMLElement;

  // Inline validation
  fields.name.addEventListener('blur', () => {
    if (!fields.name.value.trim()) {
      showError(fields.name, errors.name, 'Por favor, informe seu nome.');
    } else {
      clearError(fields.name, errors.name);
    }
  });

  fields.email.addEventListener('blur', () => {
    if (!fields.email.value.trim()) {
      showError(fields.email, errors.email, 'Por favor, informe seu e-mail.');
    } else if (!validateEmail(fields.email.value.trim())) {
      showError(fields.email, errors.email, 'E-mail inválido.');
    } else {
      clearError(fields.email, errors.email);
    }
  });

  form.addEventListener('submit', (e: Event) => {
    e.preventDefault();
    let valid = true;

    if (!fields.name.value.trim()) {
      showError(fields.name, errors.name, 'Por favor, informe seu nome.');
      valid = false;
    } else {
      clearError(fields.name, errors.name);
    }

    if (!fields.email.value.trim()) {
      showError(fields.email, errors.email, 'Por favor, informe seu e-mail.');
      valid = false;
    } else if (!validateEmail(fields.email.value.trim())) {
      showError(fields.email, errors.email, 'E-mail inválido.');
      valid = false;
    } else {
      clearError(fields.email, errors.email);
    }

    if (!valid) return;

    // Simulate submission
    const submitBtn = form.querySelector<HTMLButtonElement>('[type="submit"]')!;
    submitBtn.textContent = 'Enviando...';
    submitBtn.disabled = true;

    setTimeout(() => {
      form.reset();
      successMsg.hidden = false;
      submitBtn.textContent = 'Enviar Mensagem';
      submitBtn.disabled = false;

      setTimeout(() => { successMsg.hidden = true; }, 5000);
    }, 1200);
  });
}
