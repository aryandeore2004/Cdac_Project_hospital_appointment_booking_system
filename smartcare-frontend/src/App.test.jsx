import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";
import App from "@/App";
import { AuthProvider } from "@/context/AuthContext";

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );

describe("app routing and login", () => {
  beforeEach(() => localStorage.clear());

  it("sends anonymous visitors to the login page", async () => {
    renderAt("/patient/dashboard");
    expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
  });

  it("logs a patient in and shows the dashboard", async () => {
    renderAt("/login");
    await userEvent.click(screen.getByRole("button", { name: "Patient" }));
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(await screen.findByText(/Welcome, Priya/, {}, { timeout: 3000 })).toBeInTheDocument();
  });

  it("shows an error for a wrong password", async () => {
    renderAt("/login");
    await userEvent.type(screen.getByLabelText("Email"), "priya@sc.in");
    await userEvent.type(screen.getByLabelText("Password"), "nope");
    await userEvent.click(screen.getByRole("button", { name: "Log in" }));
    expect(
      await screen.findByText("Invalid email or password", {}, { timeout: 3000 }),
    ).toBeInTheDocument();
  });
});
