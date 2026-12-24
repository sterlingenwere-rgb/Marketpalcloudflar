import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AdminDashboardDialog } from "./Dialogs";

describe("admin market description inputs", () => {
  it("keeps focus while entering a full border description", () => {
    render(
      <AdminDashboardDialog
        open
        onOpenChange={vi.fn()}
        products={[]}
        onSave={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    const description = screen.getByLabelText("Description", { selector: "#lagosEntry1Description" });
    description.focus();
    fireEvent.change(description, { target: { value: "Fresh beef from the morning market" } });

    expect(description).toHaveValue("Fresh beef from the morning market");
    expect(document.activeElement).toBe(description);
  });
});