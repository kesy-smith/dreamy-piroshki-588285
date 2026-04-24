import { HeadContent, Scripts, createRootRoute } from '@tanstack/react-router'

import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: '#059669' },
      { title: 'Assistant Santé' },
      {
        name: 'description',
        content:
          'Assistant santé vocal — parlez pour décrire vos symptômes et recevoir des conseils simples.',
      },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body className="bg-gray-50">
        {children}
        <Scripts />
      </body>
    </html>
  )
}
