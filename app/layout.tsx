import type { Metadata } from 'next'
import cn from 'classnames'
import { Suspense } from 'react'

import {
  AuthModalProvider,
  AuthProvider,
  ErrorBoundary,
  QueryClientProvider,
  UserProvider,
  UserStatisticsProvider
} from '@/app/providers'
import { PageLayout } from '@/widgets/layout'
import { Notifications } from '@/shared/ui'

import { fontExo, fontExo2, fontRepublicaMinor } from '@/shared/assets/fonts'
import '@/app/styles/reset.css'
import '@/app/styles/variables.css'
import '@/app/styles/global.css'

export const metadata: Metadata = {
  title: 'StarDrop',
  description: 'StarDrop'
}

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang='ru'>
      <body className={cn(fontExo.variable, fontExo2.variable, fontRepublicaMinor.variable)}>
        <ErrorBoundary>
          <QueryClientProvider>
            <Suspense>
              <UserStatisticsProvider>
                <AuthProvider>
                  <UserProvider>
                    <AuthModalProvider>
                      <PageLayout>
                        {children}
                        <Notifications />
                      </PageLayout>
                    </AuthModalProvider>
                  </UserProvider>
                </AuthProvider>
              </UserStatisticsProvider>
            </Suspense>
          </QueryClientProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
