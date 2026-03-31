import { Html, Head, Main, NextScript } from "next/document";

const themeBootScript = `
  (function() {
    try {
      var tema = localStorage.getItem('tema');
      if (tema === 'escuro') {
        document.documentElement.classList.add('dark');
      }
    } catch (e) {}
  })();
`;

export default function Document() {
  return (
    <Html>
      <Head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
