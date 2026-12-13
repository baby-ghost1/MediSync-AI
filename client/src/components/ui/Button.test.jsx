import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Button from "@/components/ui/Button";

describe("Button", () => {
  it("renders children", () => {
    render(<Button>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("applies aria-label from string children", () => {
    render(<Button>Submit</Button>);
    expect(screen.getByRole("button", { name: "Submit" })).toHaveAttribute("aria-label", "Submit");
  });

  it("prefers explicit aria-label", () => {
    render(<Button aria-label="Custom label">X</Button>);
    expect(screen.getByRole("button", { name: "Custom label" })).toBeInTheDocument();
  });

  it("handles click events", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={onClick}>Click me</Button>);
    await user.click(screen.getByRole("button", { name: "Click me" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not fire click when disabled", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();

    render(<Button disabled onClick={onClick}>Disabled</Button>);
    await user.click(screen.getByRole("button"));

    expect(onClick).not.toHaveBeenCalled();
  });

  it("does not fire click when loading", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();

    render(<Button loading onClick={onClick}>Loading</Button>);
    await user.click(screen.getByRole("button"));

    expect(onClick).not.toHaveBeenCalled();
  });

  it("sets aria-busy when loading", () => {
    render(<Button loading>Loading</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
  });

  it("sets aria-disabled when disabled", () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("aria-disabled", "true");
  });

  it("renders left and right icons", () => {
    render(
      <Button leftIcon={<span data-testid="left" />} rightIcon={<span data-testid="right" />}>
        With icons
      </Button>
    );

    expect(screen.getByTestId("left")).toBeInTheDocument();
    expect(screen.getByTestId("right")).toBeInTheDocument();
  });

  it("passes through extra props", () => {
    render(<Button type="submit" data-testid="btn">Submit</Button>);
    expect(screen.getByTestId("btn")).toHaveAttribute("type", "submit");
  });
});
