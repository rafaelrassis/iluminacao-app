export const metadata = {
  title: "LUMEN API",
  description: "Backend do LUMEN — diagnóstico de iluminação residencial",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
