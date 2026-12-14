import {
  Cinzel_Decorative,
  Epilogue,
  Hind_Siliguri,
  Reem_Kufi,
  Cairo,
} from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers/providers";
import { siteConfig } from "@/config/siteConfig";

const cinzelDecorative = Cinzel_Decorative({
  weight: ["400", "700", "900"],
  subsets: ["latin"],
  variable: "--font-cinzel",
  display: "swap",
});

const epilogue = Epilogue({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-epilogue",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["bengali", "latin"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const reemKufi = Reem_Kufi({
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic", "latin"],
  variable: "--font-reem-kufi",
  display: "swap",
});

const cairo = Cairo({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata = {
  title: `${siteConfig.identity.name.en} — ${siteConfig.identity.instituteSubtitle.en} | ${siteConfig.identity.tagline.en}`,
  description: siteConfig.identity.description.en,
  keywords: [
    "online islamic institute",
    "online madrasah",
    siteConfig.identity.name.en.toLowerCase(),
    "quran learning",
    "tajweed online",
    "hifz online",
    "arabic language",
    "islamic studies",
    "international islamic institute",
  ],
  icons: {
    icon: siteConfig.identity.favicon,
  },
};

const PRE_HYDRATION_INIT_SCRIPT = `
(function () {
  try {
    var html = document.documentElement;
    var theme = window.localStorage.getItem("qn_theme");
    if (theme === "light") {
      html.classList.remove("dark");
      html.classList.add("light");
      html.style.colorScheme = "light";
    } else {
      html.classList.add("dark");
      html.classList.remove("light");
      html.style.colorScheme = "dark";
    }
    var lang = window.localStorage.getItem("qn_lang");
    var resolvedLang = (lang === "en" || lang === "bn" || lang === "ar") ? lang : "en";
    html.lang = resolvedLang;
    html.dir = resolvedLang === "ar" ? "rtl" : "ltr";
    html.setAttribute("data-lang", resolvedLang);
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  const { colors } = siteConfig.theme;
  const themeCssVars = `
    :root {
      --color-primary: ${colors.primary};
      --color-accent: ${colors.accent};
      --color-secondary: ${colors.secondary};
      --color-surface: ${colors.surface};
    }
  `;

  return (
    <html
      lang="en"
      dir="ltr"
      data-lang="en"
      className={`${cinzelDecorative.variable} ${epilogue.variable} ${hindSiliguri.variable} ${reemKufi.variable} ${cairo.variable} h-full antialiased dark`}
      suppressHydrationWarning
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCssVars }} />
        <script dangerouslySetInnerHTML={{ __html: PRE_HYDRATION_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-[#E3F2FD] text-slate-800 dark:bg-[#081226] dark:text-slate-100 transition-colors duration-200">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
