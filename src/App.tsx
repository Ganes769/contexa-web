import Docs from "./components/Docs";
import Home from "./home/Home";

export default function App() {
  if (window.location.pathname.replace(/\/+$/, "") === "/docs") return <Docs />;
  return <Home />;
}
