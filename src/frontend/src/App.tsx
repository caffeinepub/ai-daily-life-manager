import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Goals from "./pages/Goals";
import Habits from "./pages/Habits";
import Journal from "./pages/Journal";
import Tasks from "./pages/Tasks";

export type Page = "dashboard" | "tasks" | "habits" | "journal" | "goals";

export default function App() {
  const [page, setPage] = useState<Page>("dashboard");

  return (
    <>
      <Layout page={page} onNavigate={setPage}>
        {page === "dashboard" && <Dashboard onNavigate={setPage} />}
        {page === "tasks" && <Tasks />}
        {page === "habits" && <Habits />}
        {page === "journal" && <Journal />}
        {page === "goals" && <Goals />}
      </Layout>
      <Toaster richColors position="top-right" />
    </>
  );
}
