// The Style space pressed: it runs on arrival, the author's recipe and the house style's are side by side, the house style is chosen even when the check flags it, Save names the version it keeps, and a retyped step is saved as typed. The house style is drawn with the recipe page's own pieces, on both layouts.
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { StyleSpace } from "../../../../../src/domain/recipes/components/style/StyleSpace";
import type { StyleAnswer } from "../../../../../src/domain/recipes/components/style/styleSession";
import type { RestyledRecipe } from "../../../../../src/domain/recipes/restyle";
import type { RestyledPart } from "../../../../../src/domain/recipes/style";
import { resizeTo } from "../../../../helpers/layout";
import { formedStep, restyledAction, restyledStep, styleAnswer } from "../../../../helpers/restyle";

const parts = [
  {
    name: "",
    ingredients: [
      { quantity: 3, unit: null, food: { name: "garlic", pluralName: null }, note: "(smashed and sliced)", originalText: "3 cloves garlic", fixed: false },
    ],
    steps: [
      { title: "", text: "Heat 2 tablespoons oil in a wok over high heat.", summary: "" },
      { title: "", text: "Add the garlic and cook for a minute or two until fragrant.", summary: "" },
    ],
  },
];

const rewrite: RestyledPart[] = [
  {
    name: "",
    rows: [0],
    notes: ["smashed and sliced"],
    steps: [
      restyledStep("Heat 2 tbsp of the oil in the wok over high heat.", { title: "Heat the wok" }),
      restyledStep("Add the garlic and cook for 1 or 2 minutes."),
    ],
  },
];

const LABELS = { rewrite: "Save in house style", original: "Save as written" };

function setup() {
  const run = vi.fn(async () => styleAnswer({ parts }, rewrite));
  const onSave = vi.fn(async (_restyled: RestyledRecipe | null) => {});
  render(<StyleSpace recipe={{ parts }} run={run} onSave={onSave} saveLabels={LABELS} />);
  return { run, onSave, user: userEvent.setup() };
}

test("runs on arrival, and starts on the house style even with a finding, which it shows", async () => {
  const { run } = setup();
  const compare = await screen.findByTestId("style-compare");
  expect(run).toHaveBeenCalledTimes(1);
  expect(compare).toHaveAttribute("data-choice", "rewrite");
  expect(screen.getByTestId("style-status")).toHaveTextContent("Choose the version to save.");
  expect(screen.getByRole("radio", { name: /In your house style/ })).toBeChecked();
  expect(screen.getByRole("radio", { name: /As written/ })).not.toBeChecked();
  const house = screen.getByTestId("style-rewrite");
  expect(within(house).getByText("Heat the wok")).toBeInTheDocument();
  expect(within(house).getByTestId("style-finding")).toHaveTextContent("“until fragrant” is in the original but not in the rewrite.");
  expect(within(house).getByText("2 steps · 1 to check")).toBeInTheDocument();
  expect(within(screen.getByTestId("style-original")).getByText("Add the garlic and cook for a minute or two until fragrant.")).toBeInTheDocument();
  expect(screen.getByTestId("style-save")).toHaveTextContent("Save in house style");
  expect(screen.getByTestId("style-save-warning")).toHaveTextContent("Saving this drops “until fragrant”.");
});

test("Save writes the house style, a retyped step as typed, and the rewritten notes", async () => {
  const { onSave, user } = setup();
  const house = await screen.findByTestId("style-rewrite");

  await user.click(within(house).getByRole("button", { name: "Edit step 1" }));
  const field = screen.getByLabelText("Step 1 text");
  await user.clear(field);
  await user.type(field, "Heat the wok until smoking.");
  await user.click(screen.getByRole("button", { name: "Done" }));

  await user.click(screen.getByTestId("style-save"));
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
  const saved = onSave.mock.calls[0]![0]!.parts;
  expect(saved[0]!.steps.map((step) => step.text)).toEqual(["Heat the wok until smoking.", "Add the garlic and cook for 1 or 2 minutes."]);
  expect(saved[0]!.notes).toEqual(["smashed and sliced"]);
});

test("choosing As written says so on Save, only the house style can be retyped, and Save then writes nothing", async () => {
  const { onSave, user } = setup();
  await screen.findByTestId("style-compare");
  expect(within(screen.getByTestId("style-original")).queryByRole("button", { name: /Edit step/ })).not.toBeInTheDocument();

  await user.click(screen.getByRole("radio", { name: /As written/ }));
  expect(screen.getByTestId("style-compare")).toHaveAttribute("data-choice", "original");
  expect(screen.getByTestId("style-original")).toHaveAttribute("data-chosen", "true");
  expect(screen.getByTestId("style-save")).toHaveTextContent("Save as written");
  expect(screen.queryByTestId("style-save-warning")).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /Edit step/ })).not.toBeInTheDocument();

  await user.click(screen.getByTestId("style-save"));
  await waitFor(() => expect(onSave).toHaveBeenCalledWith(null));
});

test("a rewrite that merged steps is shown and saved whole", async () => {
  const merged: RestyledPart[] = [
    {
      name: "",
      rows: [0],
      notes: ["smashed and sliced"],
      steps: [restyledStep("Heat 2 tablespoons oil in a wok over high heat, then add the garlic and cook for a minute or two until fragrant.")],
    },
  ];
  const onSave = vi.fn(async (_restyled: RestyledRecipe | null) => {});
  const user = userEvent.setup();
  render(<StyleSpace recipe={{ parts }} run={async () => styleAnswer({ parts }, merged)} onSave={onSave} saveLabels={LABELS} />);
  const house = await screen.findByTestId("style-rewrite");
  expect(within(house).getAllByTestId("style-step")).toHaveLength(1);
  expect(within(screen.getByTestId("style-original")).getAllByTestId("style-step")).toHaveLength(2);

  await user.click(screen.getByTestId("style-save"));
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
  expect(onSave.mock.calls[0]![0]!.parts[0]!.steps).toHaveLength(1);
});

test("a run that fails shows why, keeps the author's steps on screen with Save as written, and can be tried again", async () => {
  const run = vi.fn().mockRejectedValueOnce(new Error("The model provider is overloaded right now."));
  run.mockResolvedValueOnce(styleAnswer({ parts }, rewrite));
  const user = userEvent.setup();
  render(<StyleSpace recipe={{ parts }} run={run} onSave={async () => {}} saveLabels={LABELS} />);
  await waitFor(() => expect(screen.getByTestId("style-error")).toHaveTextContent("overloaded"));
  expect(screen.getByText("Add the garlic and cook for a minute or two until fragrant.")).toBeInTheDocument();
  expect(screen.getByTestId("style-save")).toHaveTextContent("Save as written");
  await user.click(screen.getByRole("button", { name: "Try again" }));
  await waitFor(() => expect(screen.getByTestId("style-compare")).toBeInTheDocument());
});

test("a Save refused because the recipe changed elsewhere says so, keeps the answer, and can be run again", async () => {
  const run = vi.fn(async () => styleAnswer({ parts }, rewrite));
  const onSave = vi.fn(async (_restyled: RestyledRecipe | null) => {}).mockRejectedValueOnce(new Error("This recipe changed elsewhere — reload"));
  const user = userEvent.setup();
  render(<StyleSpace recipe={{ parts }} run={run} onSave={onSave} saveLabels={LABELS} />);
  await screen.findByTestId("style-compare");
  await user.click(screen.getByTestId("style-save"));

  const footer = screen.getByTestId("style-footer");
  await waitFor(() => expect(footer).toHaveTextContent("This recipe changed elsewhere — reload Nothing was saved."));
  expect(screen.getByTestId("style-compare")).toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Run it again" }));
  await waitFor(() => expect(run).toHaveBeenCalledTimes(2));
  expect(footer).not.toHaveTextContent("changed elsewhere");
  await user.click(await screen.findByTestId("style-save"));
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(2));
});

test("any other failed Save offers no new run", async () => {
  const user = userEvent.setup();
  const onSave = async () => Promise.reject(new Error("The server could not be reached."));
  render(<StyleSpace recipe={{ parts }} run={async () => styleAnswer({ parts }, rewrite)} onSave={onSave} saveLabels={LABELS} />);
  await user.click(await screen.findByTestId("style-save"));
  expect(await screen.findByText("The server could not be reached.")).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Run it again" })).not.toBeInTheDocument();
});

test("a rewrite that changes nothing shows the recipe once, with Save as written", async () => {
  const same: RestyledPart[] = [{ name: "", rows: [0], notes: ["(smashed and sliced)"], steps: parts[0]!.steps.map((step) => restyledStep(step.text)) }];
  render(<StyleSpace recipe={{ parts }} run={async () => styleAnswer({ parts }, same)} onSave={async () => {}} saveLabels={LABELS} />);
  await waitFor(() => expect(screen.getByTestId("style-status")).toHaveTextContent("The house style changes nothing here."));
  expect(screen.queryByTestId("style-compare")).not.toBeInTheDocument();
  expect(screen.getByTestId("style-save")).toHaveTextContent("Save as written");
});

test("a part with nothing in it, the main body once every line sat under a heading, is not shown", async () => {
  const withEmpty = [
    { name: "", ingredients: [], steps: [] },
    { ...parts[0]!, name: "Stir-fry" },
  ];
  const answer: RestyledPart[] = [
    { name: "", rows: [], notes: [], steps: [] },
    { ...rewrite[0]!, name: "Stir-fry" },
  ];
  render(<StyleSpace recipe={{ parts: withEmpty }} run={async () => styleAnswer({ parts: withEmpty }, answer)} onSave={async () => {}} saveLabels={LABELS} />);
  const house = await screen.findByTestId("style-rewrite");
  expect(within(house).getAllByRole("heading")).toHaveLength(1);
  expect(within(house).queryByRole("heading", { name: "Method" })).not.toBeInTheDocument();
});

test("a rewrite laid out in new parts is shown as the recipe will read, says so, and is saved with its layout", async () => {
  const laidOut: RestyledPart[] = [
    {
      name: "Stir-fry",
      rows: [0],
      notes: ["smashed and sliced"],
      steps: [
        restyledStep("Heat 2 tbsp of the oil in the wok over high heat.", { title: "Heat the wok" }),
        restyledStep("Add the garlic and cook for a minute or two until fragrant."),
      ],
    },
  ];
  const onSave = vi.fn(async (_restyled: RestyledRecipe | null) => {});
  const user = userEvent.setup();
  render(<StyleSpace recipe={{ parts }} run={async () => styleAnswer({ parts }, laidOut)} onSave={onSave} saveLabels={LABELS} />);
  const house = await screen.findByTestId("style-rewrite");
  expect(screen.getByTestId("style-compare")).toHaveAttribute("data-choice", "rewrite");
  expect(within(house).getByText("Laid out in new parts.")).toBeInTheDocument();
  expect(within(house).getByRole("heading", { name: "Stir-fry" })).toBeInTheDocument();
  expect(within(screen.getByTestId("style-original")).getByRole("heading", { name: "Method" })).toBeInTheDocument();

  await user.click(within(house).getByRole("button", { name: "Edit step 1" }));
  const field = screen.getByLabelText("Step 1 text");
  await user.clear(field);
  await user.type(field, "Heat the wok until smoking.");
  await user.click(screen.getByRole("button", { name: "Done" }));

  await user.click(screen.getByTestId("style-save"));
  await waitFor(() => expect(onSave).toHaveBeenCalledTimes(1));
  const saved = onSave.mock.calls[0]![0]!.parts;
  expect(saved.map((part) => [part.name, part.rows])).toEqual([["Stir-fry", [0]]]);
  expect(saved[0]!.steps[0]!.text).toBe("Heat the wok until smoking.");
});

test("a flagged laid-out rewrite still starts on the house style, and choosing As written saves nothing", async () => {
  const laidOut: RestyledPart[] = [{ ...rewrite[0]!, name: "Stir-fry" }];
  const onSave = vi.fn(async (_restyled: RestyledRecipe | null) => {});
  const user = userEvent.setup();
  render(<StyleSpace recipe={{ parts }} run={async () => styleAnswer({ parts }, laidOut)} onSave={onSave} saveLabels={LABELS} />);
  const compare = await screen.findByTestId("style-compare");
  expect(compare).toHaveAttribute("data-choice", "rewrite");
  expect(screen.getByTestId("style-finding")).toHaveTextContent("“until fragrant” is in the original but not in the rewrite.");
  await user.click(screen.getByRole("radio", { name: /As written/ }));
  await user.click(screen.getByTestId("style-save"));
  await waitFor(() => expect(onSave).toHaveBeenCalledWith(null));
});

test("while the run is out the space is a loading screen, and the recipe comes back with the answer, landing step by step", async () => {
  let answer: (value: StyleAnswer) => void = () => {};
  const run = vi.fn(() => new Promise<StyleAnswer>((resolve) => (answer = resolve)));
  render(<StyleSpace recipe={{ parts }} run={run} onSave={async () => {}} saveLabels={LABELS} />);

  await waitFor(() => expect(screen.getByTestId("style-status")).toHaveTextContent("Putting this in your house style…"));
  expect(screen.getByTestId("style-wait")).toBeInTheDocument();
  expect(screen.queryByTestId("style-compare")).not.toBeInTheDocument();
  expect(screen.getByTestId("style-space")).not.toHaveClass("style-landed");

  answer(styleAnswer({ parts }, rewrite));
  await waitFor(() => expect(screen.getByTestId("style-space")).toHaveClass("style-landed"));
  expect(screen.queryByTestId("style-wait")).not.toBeInTheDocument();
  const [first, second] = within(screen.getByTestId("style-rewrite")).getAllByTestId("style-step");
  expect(first).toHaveClass("style-step-land");
  expect(first!.style.getPropertyValue("--i")).toBe("1");
  expect(second!.style.getPropertyValue("--i")).toBe("2");
});

test("a revised rewrite says so, and its findings follow a retyped step", async () => {
  const idle: RestyledPart[] = [
    {
      ...rewrite[0]!,
      steps: [
        rewrite[0]!.steps[0]!,
        restyledStep("Add the garlic and cook for a minute or two until fragrant."),
        restyledStep("Set the wok aside while preparing the sauce."),
      ],
    },
  ];
  const withThird = [{ ...parts[0]!, steps: [...parts[0]!.steps, { title: "", text: "Set the wok aside while preparing the sauce.", summary: "" }] }];
  const user = userEvent.setup();
  render(
    <StyleSpace
      recipe={{ parts: withThird }}
      run={async () =>
        styleAnswer({ parts: withThird }, idle, {
          revisions: [
            { problems: ["One", "Two"], taken: true },
            { problems: ["Three"], taken: true },
          ],
        })
      }
      onSave={async () => {}}
      saveLabels={LABELS}
    />
  );
  const house = await screen.findByTestId("style-rewrite");
  expect(within(house).getByTestId("style-rewrite-notes")).toHaveTextContent("Checked, and rewritten twice more to fix what the checks found.");
  expect(within(house).getByTestId("style-finding")).toHaveTextContent("“Set the wok aside while preparing the sauce.” is a step with nothing to do.");

  await user.click(within(house).getByRole("button", { name: "Edit step 3" }));
  const field = screen.getByLabelText("Step 3 text");
  await user.clear(field);
  await user.type(field, "Set the wok aside to cool, 5 minutes.");
  await user.click(screen.getByRole("button", { name: "Done" }));
  // The step has something to do now, and the card says what the new words lost, as the footer does.
  expect(within(house).getByTestId("style-finding")).toHaveTextContent("“while preparing the sauce” is in the original but not in the rewrite.");
  expect(screen.getByTestId("style-save-warning")).toHaveTextContent("Saving this drops “while preparing the sauce”.");
});

describe("a form", () => {
  const dough = [
    {
      name: "",
      ingredients: [{ quantity: 500, unit: null, food: { name: "flour", pluralName: null }, note: "", originalText: "500 g flour", fixed: false }],
      steps: [
        { title: "", text: "Leave the dough on the bench for 12 to 18 hours.", summary: "" },
        { title: "", text: "Bake in a Dutch oven for 30 minutes. The pot is very hot. Every peek adds 20 minutes. Keeps for 3 days.", summary: "" },
      ],
    },
  ];
  const formed: RestyledPart[] = [
    {
      name: "",
      rows: [0],
      notes: [""],
      steps: [
        formedStep("Prove the dough", restyledAction("Leave the dough on the bench", { time: "12 to 18 hours", wait: "hands-off" })),
        formedStep(
          "Bake the loaf",
          restyledAction("Bake in the pot", {
            time: "30 minutes",
            notes: [
              { kind: "warning", text: "The pot is very hot" },
              { kind: "tip", text: "Every peek adds 20 minutes" },
            ],
          })
        ),
      ],
    },
  ];
  const lists = { equipment: ["a Dutch oven"], keeping: ["Keeps for 3 days."] };

  function space(answer = styleAnswer({ parts: dough }, formed, lists)) {
    const onSave = vi.fn(async (_restyled: RestyledRecipe | null) => {});
    render(<StyleSpace recipe={{ parts: dough }} run={async () => answer} onSave={onSave} saveLabels={LABELS} />);
    return { onSave, user: userEvent.setup() };
  }

  afterEach(() => resizeTo(390));

  for (const [layout, width] of [
    ["phone", 390],
    ["desktop", 1440],
  ] as const)
    test(`is drawn on a ${layout} as the recipe page draws it, and the author's version in the author's words`, async () => {
      resizeTo(width);
      space();
      const house = within(await screen.findByTestId("style-rewrite"));
      expect(house.getByTestId("start-ahead")).toHaveTextContent("Start ahead: leave the dough on the bench, 12–18 hours.");
      expect(house.getByTestId("equipment")).toHaveTextContent("You'll need: a Dutch oven");
      expect(within(house.getByTestId("keeping")).getByText("Keeps for 3 days.")).toBeInTheDocument();
      const lines = within(house.getAllByTestId("step-lines")[1]!).getAllByRole("listitem");
      expect(lines.map((line) => [line.dataset.line, line.textContent])).toEqual([
        ["action", "Bake in the pot, 30 minutes."],
        ["warning", "Warning: The pot is very hot."],
        ["note", "Every peek adds 20 minutes."],
      ]);

      const author = within(screen.getByTestId("style-original"));
      expect(author.queryByTestId("method-lead")).not.toBeInTheDocument();
      expect(author.queryByTestId("keeping")).not.toBeInTheDocument();
      expect(author.getByText("Leave the dough on the bench for 12 to 18 hours.")).toBeInTheDocument();
      expect(screen.queryByTestId("style-finding")).not.toBeInTheDocument();
      expect(screen.queryByTestId("style-save-warning")).not.toBeInTheDocument();
    });

  test("is saved with its actions, equipment and keeping, and offers no statements to tick", async () => {
    const { onSave, user } = space();
    await screen.findByTestId("style-compare");
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /House style/ })).not.toBeInTheDocument();
    await user.click(screen.getByTestId("style-save"));
    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ parts: formed, ...lists }));
  });

  test("a step in the form is edited line by line, and checked and saved as a form", async () => {
    const { onSave, user } = space();
    const house = within(await screen.findByTestId("style-rewrite"));
    await user.click(house.getByRole("button", { name: "Edit step 1" }));
    expect(screen.queryByText(/saved as plain text/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Edit step 1 line 1" }));
    const time = await screen.findByRole("textbox", { name: "For how long" });
    await user.clear(time);
    await user.type(time, "overnight");
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Done" }));
    await user.click(await house.findByRole("button", { name: "Done" }));

    expect(house.getByTestId("start-ahead")).toHaveTextContent("overnight");
    // The card and the footer say the same, over what Save would write.
    expect(house.getByText("2 steps · 1 to check")).toBeInTheDocument();
    expect(house.getByTestId("style-finding")).toHaveTextContent("The original’s “12 to 18 hours” is not in the rewrite.");
    expect(screen.getByTestId("style-save-warning")).toHaveTextContent("Saving this drops “12 to 18 hours”.");

    await user.click(screen.getByTestId("style-save"));
    await waitFor(() => expect(onSave).toHaveBeenCalledOnce());
    const [first] = onSave.mock.calls[0]![0]!.parts[0]!.steps;
    expect(first!.actions).toEqual([{ ...formed[0]!.steps[0]!.actions![0]!, time: "overnight" }]);
    expect(first!.text).toBe("- Leave the dough on the bench, overnight.");
  });

  test("a line left empty holds Done and Save, which say which", async () => {
    resizeTo(1440);
    const { onSave, user } = space();
    const house = within(await screen.findByTestId("style-rewrite"));
    await user.click(house.getByRole("button", { name: "Edit step 1" }));
    await user.click(house.getByRole("button", { name: "Add line" }));
    await user.click(house.getByRole("button", { name: "Done" }));
    expect(house.getByRole("textbox", { name: "What to do" })).toHaveAccessibleDescription("Say what to do, or remove the line");
    await user.click(screen.getByTestId("style-save"));
    expect(await screen.findByText("Step 1, line 2: say what to do, or remove the line.")).toBeInTheDocument();
    expect(onSave).not.toHaveBeenCalled();
    await user.type(house.getByRole("textbox", { name: "What to do" }), "Knock it back");
    expect(screen.queryByText("Step 1, line 2: say what to do, or remove the line.")).not.toBeInTheDocument();
    await user.click(screen.getByTestId("style-save"));
    await waitFor(() => expect(onSave).toHaveBeenCalledOnce());
  });

  test("a step turned into plain text on purpose is typed, drawn, checked and saved in words", async () => {
    const { onSave, user } = space();
    const house = within(await screen.findByTestId("style-rewrite"));
    await user.click(house.getByRole("button", { name: "Edit step 1" }));
    await user.click(house.getByRole("button", { name: "Edit as plain text" }));
    await user.click(within(screen.getByTestId("plain-text-confirm")).getByRole("button", { name: "Edit as plain text" }));
    const field = screen.getByRole("textbox", { name: "Step 1 text" });
    expect(field).toHaveValue("- Leave the dough on the bench, 12–18 hours.");
    await user.clear(field);
    await user.type(field, "Leave the dough overnight.");
    await user.click(screen.getByRole("button", { name: "Done" }));
    expect(house.getAllByTestId("step-lines")).toHaveLength(1);
    expect(house.queryByTestId("start-ahead")).not.toBeInTheDocument();
    expect(house.getByTestId("style-finding")).toHaveTextContent("The original’s “12 to 18 hours” is not in the rewrite.");

    await user.click(screen.getByTestId("style-save"));
    await waitFor(() => expect(onSave).toHaveBeenCalledOnce());
    const [first, second] = onSave.mock.calls[0]![0]!.parts[0]!.steps;
    expect(first).toEqual({ title: "Prove the dough", text: "Leave the dough overnight.", summary: "", actions: null });
    expect(second!.actions).toHaveLength(1);
  });

  test("what the rewrite leaves out of its keeping, or invents there, is warned about", async () => {
    space(styleAnswer({ parts: dough }, formed, { ...lists, keeping: ["Freeze until needed."] }));
    await screen.findByTestId("style-compare");
    expect(screen.getByTestId("style-save-warning")).toHaveTextContent(/drops “3” and adds “until needed”/);
  });

  test("a recipe already in the form is drawn in it on both sides", async () => {
    const [part] = dough;
    const saved = {
      ...lists,
      parts: [{ ...part!, steps: formed[0]!.steps.map((step) => ({ ...step, actions: step.actions!.map((action) => ({ ...action, uses: [] })) })) }],
    };
    const again = [{ ...formed[0]!, steps: [formed[0]!.steps[0]!, { ...formed[0]!.steps[1]!, title: "Bake" }] }];
    render(
      <StyleSpace recipe={saved} run={async () => styleAnswer(saved, again, lists)} onSave={async () => {}} saveLabels={LABELS} currentLabel="As it is now" />
    );
    expect(await screen.findByRole("radio", { name: /As it is now/ })).toBeInTheDocument();
    const now = within(await screen.findByTestId("style-original"));
    expect(now.getAllByTestId("step-lines")).toHaveLength(2);
    expect(now.getByTestId("start-ahead")).toBeInTheDocument();
    expect(now.getByTestId("keeping")).toBeInTheDocument();
  });
});
