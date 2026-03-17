import { useEffect, useState } from "react";
import { ThemeProvider } from "./components/theme-provider";
import { Chat } from "./pages/Chat";
import { Welcome } from "./pages/Welcome";
import { NotImplemented } from "./pages/NotImplemented";

function App() {
  const [currentPath, setCurrentPath] = useState(
    window.location.hash || "#/welcome",
  );

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(window.location.hash || "#/welcome");
    };

    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  if (currentPath === "#/chat") {
    return (
      <ThemeProvider>
        <Chat />
      </ThemeProvider>
    );
  }

  if (currentPath === "#/not-implemented") {
    return (
      <ThemeProvider>
        <NotImplemented />
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <Welcome />
    </ThemeProvider>
  );
}

export default App;
