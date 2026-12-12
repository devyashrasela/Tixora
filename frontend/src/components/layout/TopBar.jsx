import Logo from "./Logo.jsx";
import AuthButton from "./AuthButton.jsx";
import UserMenu from "./UserMenu.jsx";
import SearchBar from "../search/SearchBar.jsx";
import { useAuth } from "../../hooks/useAuth.js";

export default function TopBar({ filters, onFiltersChange, onClearFilters }) {
  const { isAuthenticated } = useAuth();

  return (
    <header className="tixora-glass sticky top-0 z-30 rounded-none border-x-0 border-t-0">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />

        <div className="flex items-center gap-3">
          {isAuthenticated && filters && (
            <SearchBar
              filters={filters}
              onChange={onFiltersChange}
              onClear={onClearFilters}
            />
          )}
          {isAuthenticated ? <UserMenu /> : <AuthButton />}
        </div>
      </div>
    </header>
  );
}
