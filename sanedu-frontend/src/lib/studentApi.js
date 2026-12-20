import { studentHttp } from './axios.js';

export const TALENT_COUNT = 27;
export const INTEREST_COUNT = 210;

export async function signIn(credentials) {
  const { data } = await studentHttp.post('/auth/login', credentials, {
    authenticated: false,
  });
  return data;
}

export async function registerStudent(details) {
  const { data } = await studentHttp.post('/auth/register', details, {
    authenticated: false,
  });
  return data;
}

export async function getStudentAccount(signal) {
  const { data } = await studentHttp.get('/auth/me', { authenticated: true, signal });
  return data;
}

export async function getQuestions(signal) {
  const { data } = await studentHttp.get('/questions', { authenticated: true, signal });
  const questions = Array.isArray(data?.questions) ? [...data.questions] : [];
  questions.sort((a, b) => a.number - b.number);
  const expected = TALENT_COUNT + INTEREST_COUNT;
  if (
    questions.length !== expected ||
    new Set(questions.map(({ id }) => id)).size !== expected ||
    questions.some((question, index) => {
      const number = index + 1;
      const isTalent = number <= TALENT_COUNT;
      const group = isTalent
        ? `bakat-${Math.ceil(number / 9)}`
        : `minat-${number <= 91 ? 1 : number <= 155 ? 2 : 3}`;
      return (
        question.number !== number ||
        !Number.isInteger(question.id) ||
        question.id < 1 ||
        question.id > 32767 ||
        typeof question.statement !== 'string' ||
        !question.statement.trim() ||
        question.answer_type !== (isTalent ? 'likert_5' : 'binary') ||
        question.group !== group
      );
    })
  ) {
    throw new Error('Daftar soal belum lengkap atau tidak sesuai dengan format asesmen.');
  }

  return questions;
}

export async function openAssessment(signal) {
  const { data: session } = await studentHttp.post('/sessions', undefined, {
    authenticated: true,
    signal,
  });
  const { data } = await studentHttp.get(`/sessions/${session.session_id}/answers`, {
    authenticated: true,
    signal,
  });
  return data;
}

export async function saveAssessmentAnswers(sessionId, answers) {
  const { data } = await studentHttp.put(
    `/sessions/${sessionId}/answers`,
    { answers },
    { authenticated: true }
  );
  return data;
}

export async function submitAssessment(sessionId) {
  const { data } = await studentHttp.post(
    `/sessions/${sessionId}/submit`,
    undefined,
    { authenticated: true }
  );
  return data;
}

export async function getStudentResult(signal) {
  try {
    const { data } = await studentHttp.get('/results/me', { authenticated: true, signal });
    return data;
  } catch (error) {
    if (
      error.response?.status === 404 &&
      error.response?.data?.error?.code === 'NOT_FOUND'
    ) return null;
    throw error;
  }
}
