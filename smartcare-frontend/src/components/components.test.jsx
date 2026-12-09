import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import DataTable from "./DataTable";
import FormField from "./FormField";
import StatusBadge from "./StatusBadge";
import Button from "./ui/Button";

describe("StatusBadge", () => {
  it("shows the status text", () => {
    render(<StatusBadge status="IN_ROOM" />);
    expect(screen.getByText("IN_ROOM")).toBeInTheDocument();
  });
});

describe("Button", () => {
  it("fires onClick and is disabled while loading", async () => {
    const onClick = vi.fn();
    const { rerender } = render(<Button onClick={onClick}>Save</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalledTimes(1);
    rerender(
      <Button onClick={onClick} loading>
        Save
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
  });
});

describe("FormField", () => {
  it("links the label to the input and shows an error message", () => {
    render(<FormField label="Email" name="email" error="Enter a valid email" />);
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Enter a valid email")).toBeInTheDocument();
  });
});

describe("DataTable", () => {
  const columns = [
    { header: "Name", key: "name" },
    { header: "Status", render: (r) => <StatusBadge status={r.status} /> },
    { header: "Action", render: () => <button>Open</button> },
  ];

  it("renders each row for the desktop table and the mobile cards", () => {
    render(
      <DataTable
        columns={columns}
        rows={[{ id: 1, name: "Amit", status: "BOOKED" }]}
        rowKey="id"
      />,
    );
    expect(screen.getAllByText("Amit")).toHaveLength(2); // table row + phone card
    expect(screen.getAllByRole("button", { name: "Open" })).toHaveLength(2);
  });

  it("shows the empty message", () => {
    render(<DataTable columns={columns} rows={[]} empty="Nothing here" />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
  });
});
