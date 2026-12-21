import "@fontsource-variable/vazirmatn";
import "./style.css";
export const metadata = {
  metadataBase: new URL("https://sazenoweb.ir"),
  icons: { icon: "/logo.webp" },
  title: "سازینو وب",
};
export default function Layout({ children }) {
  return (
    <html dir="rtl" lang="fa">
      <body>{children}</body>
    </html>
  );
}
