import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

const LIGHT_BG = '#F3F5FD';

/**
 * Static HTML shell for Expo web. Light semantic fallback before React hydrates;
 * WebFrame + GlobalWebStyles set --isg-bg to the resolved theme.
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en" style={{ backgroundColor: LIGHT_BG }}>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover"
        />
        <meta name="theme-color" content={LIGHT_BG} />
        <ScrollViewStyleReset />
        <style
          dangerouslySetInnerHTML={{
            __html: `
              :root { --isg-bg: ${LIGHT_BG}; --isg-accent: #3B6FD9; color-scheme: light dark; }
              html, body, #root { height: 100%; background: var(--isg-bg, ${LIGHT_BG}); }
              body { margin: 0; overscroll-behavior: none; }
            `,
          }}
        />
      </head>
      <body style={{ backgroundColor: LIGHT_BG }}>{children}</body>
    </html>
  );
}