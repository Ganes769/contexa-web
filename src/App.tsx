import Docs from "./components/Docs";
import Dashboard from "./dashboard/Dashboard";
import Home from "./home/Home";
import Pricing from "./home/Pricing";
import Privacy from "./legal/Privacy";
import Support from "./legal/Support";

export default function App() {
  const path = window.location.pathname.replace(/\/+$/, "");
  if (path === "/docs") return <Docs />;
  if (path === "/dashboard") return <Dashboard />;
  if (path === "/pricing") return <Pricing />;
  if (path === "/privacy") return <Privacy />;
  if (path === "/support") return <Support />;
  return <Home />;
}
