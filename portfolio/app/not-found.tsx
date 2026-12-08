import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#07060b",
          color: "#f3f1fa",
          fontFamily: "Inter, Helvetica, Arial, sans-serif",
        }}
      >
        <main style={{ textAlign: "center", padding: "2rem" }}>
          <p style={{ letterSpacing: "0.18em", textTransform: "uppercase", fontSize: "0.75rem" }}>
            Nicolò Peruzzi
          </p>
          <h1 style={{ fontSize: "2.5rem", margin: "0.5rem 0 1rem" }}>Page not found</h1>
          <Link href="/en" style={{ color: "#c7b2ff" }}>
            Back to the homepage
          </Link>
        </main>
      </body>
    </html>
  );
}
