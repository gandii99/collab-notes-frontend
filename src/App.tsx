import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import MainLayout from "./layouts/MainLayout";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import NotesPage from "./pages/NotesPage";
import RequireAuth from "./components/RequireAuth";
import { NoteEdit } from "./components/NoteEdit";
import { AccountSettingsPage } from "./pages/AccountSettingsPage";
import { NoteCreate } from "./components/NoteCreate";

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 w-full">
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/signin" element={<LoginPage />} />
          <Route path="/signup" element={<RegisterPage />} />
          <Route path="/about" element={<div className="p-4">O nas</div>} />
          <Route element={<RequireAuth />}>
            <Route path="/notes" element={<NotesPage />} />
            <Route
              path="/notes/create"
              element={
                <Suspense
                  fallback={<div className="p-6">Loading note editor…</div>}
                >
                  <NoteCreate />
                </Suspense>
              }
            />
            <Route path="/notes/:noteId" element={<NoteEdit />} />
            <Route path="/settings" element={<AccountSettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </div>
  );
}

export default App;
