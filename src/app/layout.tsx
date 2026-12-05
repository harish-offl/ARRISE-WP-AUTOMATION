import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: {
    default: "Arrise Digital — WhatsApp Automation",
    template: "%s · Arrise Digital",
  },
  description:
    "Arrise Digital WhatsApp Automation — manage Excel leads, AI-personalized messages, campaigns, and a strict 25-message daily cap. Partners in Progress.",
  applicationName: "Arrise Digital WhatsApp Automation",
};

const themeScript = `(function(){try{var t=localStorage.getItem('arrisedigital.theme');if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';}else{document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen antialiased" suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
