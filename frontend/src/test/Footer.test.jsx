import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Footer from "../components/layout/Footer.jsx";

describe("Footer", () => {
  it("shows a concise Tixora sign-off without navigation or social links", () => {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>
    );

    expect(
      screen.getByText("Your next great night starts here.")
    ).toBeInTheDocument();
    expect(
      screen.getByText("© 2026 Tixora. All rights reserved.")
    ).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /facebook|instagram|youtube/i }))
      .not.toBeInTheDocument();
  });
});
