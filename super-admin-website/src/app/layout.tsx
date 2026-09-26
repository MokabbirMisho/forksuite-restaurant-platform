import type { Metadata } from "next";
import "./globals.css";
import "./theme.css";
import "./frame.css";
import { PlatformFrame } from "@/components/platform-frame";
export const metadata: Metadata = { title: "ForkSuite Control Center", description: "Platform administration for restaurant clients." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body><PlatformFrame>{children}</PlatformFrame></body></html>; }
