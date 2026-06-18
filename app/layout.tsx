// app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import "@/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nexora Learn — Transform Any PDF Into Understanding",
  description:
    "Upload your study materials and our AI transforms them into notes, flashcards, quizzes, and personalized tutoring.",
  keywords: ["AI learning", "PDF to notes", "flashcards", "MCQ", "AI tutor"],
  openGraph: {
    title: "Nexora Learn",
    description: "Transform Any PDF Into Understanding",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <html lang="en" className={`${inter.variable} dark`} suppressHydrationWarning>
        <body className="bg-void text-primary antialiased">
          {children}
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                background: "#13131f",
                border: "1px solid rgba(255,255,255,0.07)",
                color: "#f8f8fc",
              },
            }}
          />
        </body>
      </html>
    </ClerkProvider>
  );
}
