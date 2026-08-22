'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { MessageCircle } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useLogin } from '@/hooks/use-login'
import { useAuthStore } from '@/store/auth-store'
import { loginSchema, type LoginFormValues } from '@/validators/auth.schema'
import { ApiError } from '@/lib/api/http-client'

export default function LoginPage() {
  const router = useRouter()
  const token = useAuthStore((s) => s.token)
  const isHydrated = useAuthStore((s) => s.isHydrated)
  const login = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    if (isHydrated && token) router.replace('/app')
  }, [isHydrated, token, router])

  const onSubmit = handleSubmit((values) => login.mutate(values))

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink-950 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-signal-500 text-ink-950">
            <MessageCircle className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl text-paper-50">
            Welcome to Pulse
          </h1>
          <p className="mt-1 text-sm text-paper-200/60">
            Enter your phone number and name. New here? We&apos;ll set up your
            account automatically.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label
              htmlFor="phone"
              className="mb-1.5 block text-xs font-medium text-paper-200/60"
            >
              Phone number
            </label>
            <Input
              id="phone"
              type="tel"
              placeholder="+15551234567"
              autoComplete="tel"
              {...register('phone')}
              error={errors.phone?.message}
            />
          </div>

          <div>
            <label
              htmlFor="name"
              className="mb-1.5 block text-xs font-medium text-paper-200/60"
            >
              Your name
            </label>
            <Input
              id="name"
              placeholder="Ada Lovelace"
              autoComplete="name"
              {...register('name')}
              error={errors.name?.message}
            />
          </div>

          {login.isError && (
            <p className="text-sm text-danger-400">
              {login.error instanceof ApiError
                ? login.error.message
                : "Couldn't log you in. Please try again."}
            </p>
          )}

          <Button type="submit" className="w-full" isLoading={login.isPending}>
            Continue
          </Button>
        </form>
      </div>
    </main>
  )
}
