// A step edited as its form, pressed: on a phone a line's boxes are a sheet,
// on a desktop, or already in a sheet, they open in place; either way the
// line prints what the boxes say as they are typed.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { StepFormEditor } from "../../../../../src/domain/recipes/components/form/StepFormEditor";
import { formedEdit, type StepEdit } from "../../../../../src/domain/recipes/draft";
import type { StepAction } from "../../../../../src/domain/recipes/form";
import { action } from "../../../../helpers/form";
import { resizeTo } from "../../../../helpers/layout";

const ROW = "11111111-1111-4111-8111-111111111111";
const sear = action({ say: "Sear the beef", heat: "high", uses: [{ ingredientId: ROW, portion: "half" }] });
const rest = action({ say: "Rest", time: "5 minutes" });

function setup(actions: StepAction[] = [sear, rest], props: { inSheet?: boolean; checked?: boolean } = {}) {
  const state: { latest: StepEdit } = { latest: formedEdit("Beef", actions) };
  const onSplit = vi.fn();
  function Harness() {
    const [edit, setEdit] = useState(state.latest);
    state.latest = edit;
    if (edit.actions === null) return <p data-testid="words">{edit.text}</p>;
    return <StepFormEditor title={edit.title} actions={edit.actions} name="Step 3" onChange={setEdit} onSplit={onSplit} {...props} />;
  }
  render(<Harness />);
  return { state, onSplit, user: userEvent.setup() };
}

const lines = () =>
  within(screen.getByRole("list", { name: "Step 3 lines" }))
    .getAllByTestId("step-lines")
    .map((line) => line.textContent);
const says = (state: { latest: StepEdit }) => state.latest.actions?.map((each) => each.say);

afterEach(() => resizeTo(390));

describe.each([
  ["phone", 390],
  ["desktop", 1440],
])("on a %s", (layout, width) => {
  beforeEach(() => resizeTo(width));
  const openLine = async (user: ReturnType<typeof userEvent.setup>, line: number) => {
    await user.click(screen.getByRole("button", { name: `Edit step 3 line ${line}` }));
    return within(
      layout === "phone" ? await screen.findByRole("dialog", { name: `Step 3, line ${line}` }) : screen.getByRole("group", { name: `Step 3, line ${line}` })
    );
  };

  test("each box changes its field and the line as it prints, and the rows it uses stay", async () => {
    const { state, user } = setup();
    expect(lines()).toEqual(["Sear the beef over high heat.", "Rest, 5 minutes."]);
    const boxes = await openLine(user, 1);
    expect(boxes.getByRole("radio", { name: "high" })).toBeChecked();
    await user.click(boxes.getByRole("radio", { name: "medium-high" }));
    await user.type(boxes.getByRole("textbox", { name: "Until" }), "browned");
    await user.type(boxes.getByRole("textbox", { name: "For how long" }), "4 minutes{Enter}");
    await user.click(boxes.getByText("More"));
    await user.type(boxes.getByRole("textbox", { name: "Meanwhile" }), "turning once");
    await user.type(boxes.getByRole("textbox", { name: "Only if / while" }), "if using beef");
    await user.type(boxes.getByRole("textbox", { name: "Repeat" }), "in 2 batches");
    await user.click(boxes.getByRole("radio", { name: "Wait and watch" }));
    expect(state.latest.actions![0]).toEqual({
      ...sear,
      heat: "medium-high",
      until: "browned",
      time: "4 minutes",
      during: "turning once",
      when: "if using beef",
      repeat: "in 2 batches",
      wait: "active",
    });
    if (layout === "phone")
      expect(screen.getByTestId("line-print")).toHaveTextContent("If using beef, sear the beef over medium-high heat, turning once, until browned");
    expect(lines()[0]).toBe("If using beef, sear the beef over medium-high heat, turning once, until browned, 4 minutes, in 2 batches.");
    // A temperature is typed, and no stove word is then the chosen one.
    await user.clear(boxes.getByRole("textbox", { name: "Heat" }));
    await user.type(boxes.getByRole("textbox", { name: "Heat" }), "180°C");
    expect(lines()[0]).toContain("at 180°C");
    expect(boxes.getByRole("radio", { name: "medium-high" })).not.toBeChecked();
  });

  test("a warning is added as a line of its own, and a note's kind can change", async () => {
    const { state, user } = setup();
    const boxes = await openLine(user, 1);
    await user.click(boxes.getByRole("button", { name: "Add warning" }));
    await user.type(boxes.getByRole("textbox", { name: "Note 1, a warning" }), "The oil spits");
    expect(state.latest.actions![0]!.notes).toEqual([{ kind: "warning", text: "The oil spits" }]);
    expect(lines()[0]).toContain("Warning: The oil spits.");
    await user.click(boxes.getByRole("combobox", { name: "Note 1 kind" }));
    await user.click(await screen.findByRole("option", { name: "Why" }));
    expect(state.latest.actions![0]!.notes[0]!.kind).toBe("reason");
    await user.click(boxes.getByRole("button", { name: "Remove note 1" }));
    expect(state.latest.actions![0]!.notes).toEqual([]);
  });

  test("a line is added, moved and removed, the open one followed", async () => {
    const { state, user } = setup();
    await user.click(screen.getByRole("button", { name: "Add line" }));
    const what = await screen.findByRole("textbox", { name: "What to do" });
    await waitFor(() => expect(what).toHaveFocus());
    await user.type(what, "Slice");
    expect(says(state)).toEqual(["Sear the beef", "Rest", "Slice"]);
    await user.click(screen.getByRole("button", { name: "Move line 3 up" }));
    expect(says(state)).toEqual(["Sear the beef", "Slice", "Rest"]);
    expect(screen.getByRole("textbox", { name: "What to do" })).toHaveValue("Slice");
    await user.click(screen.getByRole("button", { name: "Add line below" }));
    expect(says(state)).toEqual(["Sear the beef", "Slice", "", "Rest"]);
    await user.click(screen.getByRole("button", { name: "Remove line" }));
    expect(says(state)).toEqual(["Sear the beef", "Slice", "Rest"]);
  });

  test("a line after the first can start a new step", async () => {
    const { onSplit, user } = setup();
    const first = await openLine(user, 1);
    expect(first.queryByRole("button", { name: "Split step here" })).not.toBeInTheDocument();
    await user.click(first.getByRole("button", { name: layout === "phone" ? "Done" : "Close" }));
    await user.click((await openLine(user, 2)).getByRole("button", { name: "Split step here" }));
    expect(onSplit).toHaveBeenCalledWith(1);
  });
});

test("Edit as plain text says what goes, can be thought better of, and then hands back what the step prints", async () => {
  const { state, user } = setup([sear, { ...rest, notes: [{ kind: "tip", text: "Longer is fine" }] }]);
  await user.click(screen.getByRole("button", { name: "Edit as plain text" }));
  expect(screen.getByTestId("plain-text-confirm")).toHaveTextContent("Only restyling the recipe lays the step out again.");
  await user.click(screen.getByRole("button", { name: "Keep the lines" }));
  expect(state.latest.actions).toHaveLength(2);
  await user.click(screen.getByRole("button", { name: "Edit as plain text" }));
  await user.click(within(screen.getByTestId("plain-text-confirm")).getByRole("button", { name: "Edit as plain text" }));
  expect(state.latest).toEqual({ title: "Beef", text: "- Sear the beef over high heat.\n- Rest, 5 minutes.", summary: "Longer is fine.", actions: null });
});

test("the label is edited, and the last line removed leaves an empty step in words", async () => {
  const { state, user } = setup([rest]);
  await user.type(screen.getByRole("textbox", { name: "Step 3 label" }), " again");
  expect(state.latest).toEqual(formedEdit("Beef again", [rest]));
  await user.click(screen.getByRole("button", { name: "Edit step 3 line 1" }));
  await user.click(await screen.findByRole("button", { name: "Remove line" }));
  expect(state.latest).toEqual({ title: "Beef again", text: "", summary: "", actions: null });
});

test("already in a sheet, a phone opens the line in place", async () => {
  const { user } = setup(undefined, { inSheet: true });
  await user.click(screen.getByRole("button", { name: "Edit step 3 line 1" }));
  expect(screen.getByRole("group", { name: "Step 3, line 1" })).toBeInTheDocument();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("after a refused save, a line that cannot be saved says so while closed", () => {
  setup([sear, { ...rest, say: "" }], { checked: true });
  expect(screen.getByRole("alert")).toHaveTextContent("Say what to do, or remove the line");
});
