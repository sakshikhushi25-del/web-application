import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFound() {
  return <main className="not-found"><span className="not-found-mark">404</span><h1>Looks like we lost our way.</h1><p>The page you’re looking for isn’t here, but your care plan is still right where you left it.</p><Link className="button button-primary" to="/"><ArrowLeft size={16} /> Go back home</Link></main>;
}
