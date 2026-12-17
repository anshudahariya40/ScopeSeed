import { Route, Routes } from "react-router-dom";
import { PublicLayout } from "./components/PublicLayout";
import { Home } from "./pages/Home";
import { HowItWorks } from "./pages/HowItWorks";
import { Examples } from "./pages/Examples";
import { Download } from "./pages/Download";
import { Help } from "./pages/Help";
import { Report } from "./pages/Report";
import { NotFound } from "./pages/NotFound";
import { Welcome } from "./pages/Welcome";
import { Auth } from "./pages/Auth";
import { WorkspaceBoundary, WorkspaceModeProvider } from "./context/WorkspaceModeContext";
import { WorkspaceOverview } from "./pages/workspace/WorkspaceOverview";
import { WorkspaceUnavailable } from "./pages/workspace/WorkspaceUnavailable";
import { RequestAnalyzer } from "./pages/workspace/RequestAnalyzer";
import { RequirementReview } from "./pages/workspace/RequirementReview";
import { ProjectBrief } from "./pages/workspace/ProjectBrief";
import { Deliverables } from "./pages/workspace/Deliverables";
import { ClientQuestions } from "./pages/workspace/ClientQuestions";
import { ReviewAndCopy } from "./pages/workspace/ReviewAndCopy";
import { Settings } from "./pages/workspace/Settings";
import { ChangeRequests } from "./pages/workspace/ChangeRequests";
import { routes } from "./config/routes";

export function App() {
  return (
    <WorkspaceModeProvider><Routes>
      <Route path={routes.login.href} element={<Auth key="login" mode="login" />} />
      <Route path={routes.register.href} element={<Auth key="register" mode="register" />} />
      <Route path="/welcome" element={<Welcome key="onboarding" />} />
      <Route path="/demo" element={<Welcome key="demo" mode="demo" />} />
      {import.meta.env.DEV && <Route path="/preview" element={<Welcome key="preview" mode="preview" />} />}
      <Route path="/workspace" element={<WorkspaceBoundary />}>
        <Route index element={<WorkspaceOverview />} />
        <Route path="new" element={<RequestAnalyzer />} />
        <Route path="analyze" element={<RequestAnalyzer />} />
        <Route path="requirements" element={<RequirementReview />} />
        <Route path="brief" element={<ProjectBrief />} />
        <Route path="deliverables" element={<Deliverables />} />
        <Route path="questions" element={<ClientQuestions />} />
        <Route path="review" element={<ReviewAndCopy />} />
        <Route path="settings" element={<Settings />} />
        <Route path="projects" element={<WorkspaceUnavailable title="Projects unavailable" feature="Project assignments" />} />
        <Route path="dependencies" element={<WorkspaceUnavailable title="Dependencies unavailable" feature="Technical inputs" />} />
        <Route path="changes" element={<ChangeRequests />} />
        <Route path="*" element={<WorkspaceUnavailable title="Page unavailable" feature="This workspace destination" />} />
      </Route>
      <Route element={<PublicLayout />}>
        <Route path={routes.home.href} element={<Home />} />
        <Route path={routes.how.href} element={<HowItWorks />} />
        <Route path={routes.examples.href} element={<Examples />} />
        <Route path={routes.download.href} element={<Download />} />
        <Route path={routes.help.href} element={<Help />} />
        <Route path={routes.report.href} element={<Report />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes></WorkspaceModeProvider>
  );
}
