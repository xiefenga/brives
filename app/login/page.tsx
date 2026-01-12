import { redirect } from 'next/navigation'

import { auth } from '~/server/auth'

import LoginForm from '~/features/login/login-form'

const LoginPage = () => {
  return (
    <div>
      <LoginForm
        onGithubLogin={async () => {
          'use server'
          const res = await auth.api.signInSocial({
            body: {
              provider: 'github',
              callbackURL: '/',
            },
          })
          if (!res.url) {
            throw new Error('No URL returned from signInSocial')
          }
          redirect(res.url)
        }}
      />
    </div>
  )
}

export default LoginPage
