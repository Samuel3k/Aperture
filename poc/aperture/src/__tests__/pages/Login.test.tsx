
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, test, expect } from "vitest";
import { LoginForm } from "../../pages/Login";

describe("Loginpage", () => {
    test("renders email and password fields", () => {
        render(
          <MemoryRouter>
            <LoginForm />
          </MemoryRouter>
        );
    
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
      });
})