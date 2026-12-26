import Docs from "./components/Docs";
import Dashboard from "./dashboard/Dashboard";
import Home from "./home/Home";

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "");
  if (path === "/docs") return <Docs />;
  if (path === "/dashboard") return <Dashboard />;
  return <Home />;
}
