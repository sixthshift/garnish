// The Settings footer.
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { Version } from "../../../../../src/app/features/settings/components/Version";
import { buildLabel } from "../../../../../src/lib/version";

test("the Settings footer names the version this build was stamped with", () => {
  const html = renderToString(<Version />);
  expect(html).toContain(`Garnish ${buildLabel()}`);
});
