'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { createHash, timingSafeEqual } from 'node:crypto'
import { ADMIN_COOKIE, ADMIN_SESSION_SECONDS } from '@/lib/admin-token'
import { iniciarSessaoAdmin } from '@/lib/admin-session'
import { reservarAtualizacao } from '@/lib/supabase-admin'

export async function logar(prevState: any, formData: FormData) {
  const senhaDigitada = formData.get('password')
  const senhaSecreta = process.env.ADMIN_PASSWORD
  try {
    if (await reservarAtualizacao('login') > 0) {
      return { error: 'Muitas tentativas. Aguarde um minuto e tente novamente.' }
    }
  } catch {
    return { error: 'Login temporariamente indisponível.' }
  }
  const hash = (senha: string) => createHash('sha256').update(senha).digest()
  if (!senhaSecreta || typeof senhaDigitada !== 'string' ||
      !timingSafeEqual(hash(senhaDigitada), hash(senhaSecreta))) {
    return { error: 'Senha incorreta!' }
  }

  const token = await iniciarSessaoAdmin()
  if (!token) return { error: 'Login administrativo indisponível.' }
  const cookieStore = await cookies()
  cookieStore.set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: ADMIN_SESSION_SECONDS,
    path: '/',
  })
  redirect('/admin')
}

export async function deslogar() {
  const cookieStore = await cookies()
  cookieStore.delete(ADMIN_COOKIE)
  redirect('/login')
}
