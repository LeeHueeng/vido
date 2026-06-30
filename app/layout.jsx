import "./globals.css";

export const metadata = {
  title: "Vido",
  description: "Simple Veo 3.1 video generator",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
