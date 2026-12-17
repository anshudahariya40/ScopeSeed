import { Link } from "react-router-dom";
import { ExampleExplorer } from "../components/ExampleExplorer";
import { routes } from "../../../app/routes";
import "../styles/examples.css";
export function Examples() {
  return (
    <div className="examples-page">
      <section className="page-intro container">
        <span className="eyebrow">A clearer starting point</span>
        <h1>
          Explore a project <br />
          <em>before you build it.</em>
        </h1>
        <p>
          See how different client requests become structured project
          requirements.
        </p>
        <span className="page-note">
          Four predefined examples. Real questions to ask. No account needed.
        </span>
      </section>
      <section
        className="container example-library"
        aria-label="Project example explorer"
      >
        <ExampleExplorer />
      </section>
      <aside className="container page-endnote">
        <h2>Your next step is a conversation.</h2>
        <p>
          Use the sample questions to understand how a brief takes shape. Your
          own project workspace is available for demonstration and editing.
        </p>
        <Link className="text-link" to={routes.how.href}>
          Understand the full workflow
        </Link>
      </aside>
    </div>
  );
}
