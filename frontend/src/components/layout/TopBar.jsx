import Logo from "./Logo.jsx";
import AuthButton from "./AuthButton.jsx";
import UserMenu from "./UserMenu.jsx";
import SearchBar from "../search/SearchBar.jsx";
import CategoryTabs from "../search/CategoryTabs.jsx";
import { useAuth } from "../../hooks/useAuth.js";

export default function TopBar({
  filters,
  onFiltersChange,
  onClearFilters,
  events = [],
}) {
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
        <Logo />

        {isAuthenticated && filters && (
          <SearchBar
            filters={filters}
            onChange={onFiltersChange}
            onClear={onClearFilters}
            events={events}
          />
        )}

        {isAuthenticated ? <UserMenu /> : <AuthButton />}
      </div>

      {isAuthenticated && filters && (
        <CategoryTabs
          activeCategory={filters.category}
          onSelect={(category) => onFiltersChange({ ...filters, category })}
          events={events}
        />
      )}
    </header>
  );
}
