import { Sparkles } from "lucide-react";
import { Link } from "./link";

/** Shown where Klerk has to know the website first. */
export function TrainFirst() {
  return (
    <article className="saas-card setup-card">
      <div className="card-heading">
        <div>
          <h2>Eerst Klerk trainen</h2>
          <p>Zodra Klerk je website kent, kun je hier verder.</p>
        </div>
      </div>
      <div className="setup-form">
        <Link className="button button-dark" to="/dashboard/train">
          <Sparkles size={16} /> Train Klerk AI
        </Link>
      </div>
    </article>
  );
}
