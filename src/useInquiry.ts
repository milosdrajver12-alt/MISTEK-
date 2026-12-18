import { useEffect, useState, type FormEvent, type ChangeEvent } from 'react';
import type { Navigate } from './useNavigation';
import { web3FormsAccessKey, web3FormsEndpoint } from './siteData';

type FormStatus = 'idle' | 'loading' | 'success' | 'error';

const emptyDraft = { name: '', email: '', phone: '', message: '' };

// Keep the draft and request alive across client-side route changes.
export function useInquiry(selection: Navigate['selection']) {
  const [draft, setDraft] = useState(emptyDraft);
  const [formStatus, setFormStatus] = useState<FormStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const pending = formStatus === 'loading';

  // History navigation may change the package without going through the form.
  useEffect(() => {
    setFormStatus(status => status === 'loading' ? status : 'idle');
    setErrorMessage('');
  }, [selection.build, selection.maintenance]);

  useEffect(() => {
    if (!pending) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = true;
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [pending]);

  const clearFeedback = () => {
    if (!pending) {
      setFormStatus('idle');
      setErrorMessage('');
    }
  };

  const field = (key: keyof typeof emptyDraft) => ({
    value: draft[key],
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      if (pending) return;
      clearFeedback();
      const value = event.target.value;
      setDraft(previous => ({ ...previous, [key]: value }));
    },
  });

  const submit = async (event: FormEvent<HTMLFormElement>, selectedTopic: string) => {
    event.preventDefault();
    if (formStatus === 'loading') return;

    const form = event.currentTarget;
    const rawData = new FormData(form);
    const name = String(rawData.get('name') ?? '').trim();
    const email = String(rawData.get('email') ?? '').trim();
    const phone = String(rawData.get('phone') ?? '').trim();
    const message = String(rawData.get('message') ?? '').trim();

    if (!name || !email || !message) {
      setFormStatus('error');
      setErrorMessage('Molimo vas da popunite ime, email adresu i poruku.');
      return;
    }

    setFormStatus('loading');
    setErrorMessage('');

    const formData = new FormData();
    formData.append('access_key', web3FormsAccessKey);
    formData.append('subject', `Nova poruka (${selectedTopic}) — MISTEK DIGITAL WEB`);
    formData.append('from_name', 'MISTEK DIGITAL WEB');
    formData.append('name', name);
    formData.append('email', email);
    formData.append('replyto', email);
    formData.append('Tema upita', selectedTopic);
    if (phone) {
      formData.append('Telefon', phone);
    }
    formData.append('message', message);

    if (rawData.get('botcheck')) {
      formData.append('botcheck', String(rawData.get('botcheck')));
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(web3FormsEndpoint, { signal: controller.signal, method: 'POST', body: formData });
      let result: { success?: boolean } = {};
      try {
        result = await response.json();
      } catch {
        result = {};
      }
      if (!response.ok || result.success !== true) {
        throw new Error('Slanje nije uspelo');
      }
      setDraft(emptyDraft);
      setFormStatus('success');
    } catch {
      setFormStatus('error');
      setErrorMessage(controller.signal.aborted
        ? 'Vreme čekanja je isteklo. Slanje nije potvrđeno. Proverite pre ponovnog slanja ili nas pozovite.'
        : 'Došlo je do greške prilikom slanja poruke. Pokušajte ponovo.');
    } finally {
      window.clearTimeout(timer);
    }
  };

  return { field, submit, pending, formStatus, errorMessage, clearFeedback };
}
