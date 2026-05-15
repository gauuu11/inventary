import "./globals.css";
import Sidebar from "./components/sidebar";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body style={{ display: "flex" }}>

        {/* Sidebar */}
        <Sidebar />

        {/* Page Content */}
        <div style={{ flex: 1, padding: "20px" }}>
          {children}
        </div>

      </body>
    </html>
  );
}