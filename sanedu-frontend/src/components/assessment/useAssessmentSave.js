import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiErrorMessage, clearAuthToken } from '@/lib/axios';
import { saveAssessmentAnswers } from '@/lib/studentApi';

export default function useAssessmentSave(sessionId) {
  const router = useRouter();
  const [saveStatus, setSaveStatus] = useState('saved');
  const [saveError, setSaveError] = useState('');
  const pending = useRef(new Map());
  const inFlight = useRef(null);
  const timer = useRef(null);
  const active = useRef(false);

  useEffect(() => {
    active.current = true;
    const warnIfUnsaved = (event) => {
      if (!pending.current.size && !inFlight.current) return;
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', warnIfUnsaved);
    return () => {
      active.current = false;
      clearTimeout(timer.current);
      window.removeEventListener('beforeunload', warnIfUnsaved);
    };
  }, []);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (inFlight.current) return inFlight.current;
    if (!pending.current.size) return Promise.resolve(true);

    const save = async () => {
      setSaveStatus('saving');
      setSaveError('');
      while (pending.current.size) {
        const batch = pending.current;
        pending.current = new Map();
        try {
          await saveAssessmentAnswers(
            sessionId,
            Array.from(batch, ([question_id, value]) => ({ question_id, value }))
          );
        } catch (error) {
          pending.current = new Map([...batch, ...pending.current]);
          if (!active.current) return false;
          if (error.response?.status === 401) {
            clearAuthToken();
            router.replace('/login');
          }
          setSaveStatus('failed');
          setSaveError(apiErrorMessage(error, 'Jawaban belum tersimpan. Coba lagi.'));
          return false;
        }
      }
      if (active.current) setSaveStatus('saved');
      return true;
    };

    inFlight.current = save().finally(() => {
      inFlight.current = null;
    });
    return inFlight.current;
  }, [router, sessionId]);

  const queueAnswer = (questionId, value) => {
    pending.current.set(questionId, value);
    setSaveStatus('saving');
    setSaveError('');
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 900);
  };

  return { queueAnswer, flush, saveStatus, saveError };
}
