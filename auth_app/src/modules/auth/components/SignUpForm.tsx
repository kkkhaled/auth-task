'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useAppDispatch } from '@/core/store/hooks';
import { signUpSchema, type SignUpValues } from '../schemas/auth.schema';
import { signUp } from '../store/auth.thunks';

const FORM_FIELDS = ['email', 'name', 'password'] as const;
type FormField = (typeof FORM_FIELDS)[number];

const isFormField = (field: string | undefined): field is FormField =>
  FORM_FIELDS.some((formField) => formField === field);

/**
 * Input messages come from the zod schema. The thunk shows the success or
 * failure alert; a backend error that names one of these inputs (e.g. a
 * duplicate email) is also shown under that input.
 */
export function SignUpForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { email: '', name: '', password: '' },
  });

  // handleSubmit ignores new submits while isSubmitting, so no duplicate requests.
  const onSubmit = async (values: SignUpValues) => {
    const result = await dispatch(signUp(values));
    if (signUp.fulfilled.match(result)) {
      router.replace('/');
      return;
    }

    const field = result.payload?.field;
    if (isFormField(field)) {
      setError(field, { message: result.payload?.message }, { shouldFocus: true });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Input
        label="Name"
        autoComplete="name"
        placeholder="Your name"
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label="Password"
        type="password"
        autoComplete="new-password"
        hint="At least 8 characters, with a letter, a number and a special character."
        error={errors.password?.message}
        {...register('password')}
      />

      <Button type="submit" isLoading={isSubmitting} className="w-full">
        Create account
      </Button>

      <p className="text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link href="/signin" className="font-semibold text-indigo-600 hover:text-indigo-500">
          Sign in
        </Link>
      </p>
    </form>
  );
}
