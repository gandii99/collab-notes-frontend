import { Outlet, useSearchParams } from "react-router-dom";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import AssideMenu from "../components/AssideMenu";
import { useAuth } from "../shared/auth/useAuth";
import ModalUserTagManagement from "../components/ModalUserTagManagement";
import { useGetUserTagsQuery } from "../services/query/notes";
import SvgBurgerMenu from "../components/svg-icons/SvgBurgerMenu";
import { useEffect, useState } from "react";
import useMediaQuery from "../hooks/useMediaQuery";
import clsx from "clsx";

export default function MainLayout() {
  const { user } = useAuth();
  const isAuthenticated = !!user;
  const [searchParams, setSearchParams] = useSearchParams();
  const isUserTagManagementModalActive = searchParams.has("modal-tags");

  const isMd = useMediaQuery("(min-width: 768px)");
  const isLg = useMediaQuery("(min-width: 1024px)");

  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(isMd);
  const [isMenuExpanded, setIsMenuExpanded] = useState<boolean>(isLg);
  const isAbove390 = useMediaQuery("(min-width: 391px)");
  const isMenuOverlay = (!isLg && isMenuExpanded) || !isAbove390;

  const {
    data: userTags = [],
    isLoading: isUserTagsLoading,
    isSuccess: isUserTagsSuccess,
    error: userTagsError,
  } = useGetUserTagsQuery({ enabled: isAuthenticated });

  useEffect(() => {
    if (!isMd) {
      // Mobile: floating
      setIsMenuOpen(false);
    } else if (!isLg) {
      // Tablet: same ikony
      setIsMenuOpen(true);
      setIsMenuExpanded(false);
    } else {
      // Desktop: pełne menu
      setIsMenuOpen(true);
      setIsMenuExpanded(true);
    }
  }, [isMd, isLg]);

  if (isUserTagsLoading) return <div className="p-4">Ładowanie...</div>;
  if (isAuthenticated && !isUserTagsSuccess) {
    return (
      <div className="p-4 text-red-500">
        Wystąpił błąd podczas ładowania tagów: {userTagsError?.message}
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full">
      {isAuthenticated && (
        <>
          {isMenuOpen && (
            <aside
              className={clsx([
                "h-screen z-50 bg-gray-800",
                isMenuExpanded ? "w-64" : "w-16",
                // isMd ? "sticky top-0 shrink-0" : "fixed top-0 left-0",
                isMenuOverlay ? "fixed top-0 left-0" : "sticky top-0",
              ])}
            >
              <AssideMenu
                userTags={userTags}
                isMenuExpanded={isMenuExpanded}
                setIsMenuExpanded={setIsMenuExpanded}
                setIsMenuOpen={setIsMenuOpen}
              />
            </aside>
          )}
          {!isMenuOpen && (
            <div
              className={clsx([
                "flex justify-center items-center fixed top-3 left-3 bg-gray-800 w-10 h-10 rounded-full text-white cursor-pointer",
              ])}
              onClick={() => setIsMenuOpen(true)}
            >
              <SvgBurgerMenu className="w-5 h-5" />
            </div>
          )}
        </>
      )}
      <section className="flex min-w-0 flex-1 flex-col">
        {!isAuthenticated && <Header />}
        <main className="flex-1 min-w-0 bg-gray-100">
          <Outlet />
        </main>
        <Footer />
      </section>
      {isAuthenticated && isUserTagManagementModalActive && (
        <ModalUserTagManagement
          userTags={userTags}
          onClose={() => {
            searchParams.delete("modal-tags");
            setSearchParams(searchParams);
          }}
        />
      )}
    </div>
  );
}
