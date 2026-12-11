import { Outlet } from "react-router-dom";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import AssideMenu from "../components/AssideMenu";
import { useAuth } from "../shared/auth/useAuth";

export default function MainLayout() {
  const { user } = useAuth();
  const isAuthenticated = !!user;

  return (
    <div className="min-h-screen flex ">
      {isAuthenticated && <AssideMenu />}
      <section className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 w-full p-6 bg-gray-100">
          <Outlet />
        </main>
        <Footer />
      </section>
    </div>
  );
}
