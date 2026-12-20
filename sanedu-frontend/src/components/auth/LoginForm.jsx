'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import { apiErrorMessage, storeAuthToken } from '@/lib/axios';
import { signIn } from '@/lib/studentApi';
import { AuthInputField } from './AuthFields';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginForm() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [requestError, setRequestError] = useState('');

  const handleFieldChange = (field) => (event) => {
    setRequestError('');
    const nextValue =
      field === 'rememberMe' ? event.target.checked : event.target.value;

    setFormData((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = formData.email.trim();

    if (!trimmedEmail) {
      nextErrors.email = 'Email wajib diisi';
    } else if (trimmedEmail.length > 150 || !EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Format email belum valid';
    }

    if (!formData.password) {
      nextErrors.password = 'Kata sandi wajib diisi';
    } else if (formData.password.length > 128) {
      nextErrors.password = 'Maksimal 128 karakter';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || submitSuccess || !validate()) return;

    setRequestError('');
    setIsSubmitting(true);
    try {
      const { access_token, user } = await signIn({
        email: formData.email.trim(),
        password: formData.password,
      });
      storeAuthToken(access_token, formData.rememberMe);
      setSubmitSuccess(true);
      router.replace(user.role === 'consultant' ? '/admin/dashboard' : '/siswa/dashboard');
    } catch (error) {
      setRequestError(apiErrorMessage(error, 'Gagal masuk. Silakan coba lagi.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#0A1931]">
          Masuk ke Akunmu
        </h1>
        <p className="mt-1.5 text-sm leading-relaxed text-[#64748B]">
          Masukkan email dan kata sandi yang sudah terdaftar.
        </p>
      </div>

      {/* Feedback Banners */}
      {submitSuccess && (
        <div
          role="status"
          className="mt-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-700"
        >
          <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
          <span>Berhasil masuk! Mengarahkan ke dashboard...</span>
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {requestError && (
          <p role="alert" className="rounded-lg bg-rose-50 p-2.5 text-sm text-rose-700">
            {requestError}
          </p>
        )}
        <AuthInputField
          id="login-email"
          name="email"
          label="Email"
          type="email"
          value={formData.email}
          onChange={handleFieldChange('email')}
          placeholder="nama@email.com"
          icon={Mail}
          autoComplete="email"
          error={errors.email}
          disabled={isSubmitting || submitSuccess}
        />

        <AuthInputField
          id="login-password"
          name="password"
          label="Kata Sandi"
          type="password"
          value={formData.password}
          onChange={handleFieldChange('password')}
          placeholder="Masukkan kata sandi"
          icon={Lock}
          autoComplete="current-password"
          error={errors.password}
          disabled={isSubmitting || submitSuccess}
        />

        {/* Utility row: Remember me */}
        <div className="flex items-center justify-between gap-3 pt-0.5">
          <label
            htmlFor="remember-me"
            className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#64748B] select-none"
          >
            <input
              id="remember-me"
              name="rememberMe"
              type="checkbox"
              checked={formData.rememberMe}
              onChange={handleFieldChange('rememberMe')}
              disabled={isSubmitting || submitSuccess}
              className="size-4 cursor-pointer rounded border-slate-300 accent-[#0055CC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC]"
            />
            <span>Ingat saya</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || submitSuccess}
          className="group mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0055CC] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#003F99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0055CC] active:translate-y-px disabled:cursor-not-allowed disabled:opacity-75"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              <span>Memproses...</span>
            </>
          ) : submitSuccess ? (
            <>
              <CheckCircle2 className="size-4" aria-hidden="true" />
              <span>Berhasil Masuk</span>
            </>
          ) : (
            <>
              <span>Masuk ke Dashboard</span>
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </>
          )}
        </button>
      </form>

      {/* Footer Switch */}
      <p className="mt-6 text-center text-sm text-[#64748B]">
        Belum punya akun?{' '}
        <Link
          href="/register"
          className="font-semibold text-[#0055CC] transition-colors hover:text-[#003F99]"
        >
          Daftar sekarang
        </Link>
      </p>
    </div>
  );
}
