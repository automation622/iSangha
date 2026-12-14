import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

/**
 * Static HTML shell for Expo web. Sets a dark splash background before React
 * hydrates so route transitions never flash white.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en" style={{ backgroundColor: '#070B16' }}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content="#070B16" />
        <ScrollViewStyleReset />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              :root { --isg-bg: #070B16; --isg-accent: #3B6FD9; }
              html, body, #root { height: 100%; background: #070B16; }
              body { margin: 0; overscroll-behavior: none; }
            `,
          }}
        />
      </head>
      <body style={{ backgroundColor: '#070B16' }}>{children}</body>
    </html>
  );
}
