import { getRouteApi } from "@tanstack/react-router";
import { useLayout } from "../../../../lib/useLayout";
import { Appearance } from "../components/Appearance";
import { DefinitionsGrid } from "../components/desktop/DefinitionsGrid";
import { type SettingsGroup, SettingsMenu } from "../components/desktop/SettingsMenu";
import { DefinitionsList } from "../components/mobile/DefinitionsList";
import { SettingsList, SettingsSectionScreen } from "../components/mobile/SettingsList";
import type { SettingsSectionId } from "../components/settingsSections";
import { TimerAlerts } from "../components/TimerAlerts";
import { AislesTab } from "../components/tabs/AislesTab";
import { AiTab } from "../components/tabs/AiTab";
import { BackupTab } from "../components/tabs/BackupTab";
import { DiagnosticsTab, recentCount } from "../components/tabs/DiagnosticsTab";
import { McpTab } from "../components/tabs/McpTab";
import { PlannerTab } from "../components/tabs/PlannerTab";
import { TagsTab } from "../components/tabs/TagsTab";
import { UnitsTab } from "../components/tabs/UnitsTab";
import { Version } from "../components/Version";

const route = getRouteApi("/settings");

/** A group of places as the page builds it: the menu's, with the phone list's count for the library. */
type Place = { label: string; sections: (SettingsGroup["sections"][number] & { value: SettingsSectionId; count?: number })[] };

export function SettingsPage() {
  const { aisles, units, definitions, definitionUsage, definitionPacks, definitionLinks, tags, recipes, planRules, autoPlan, ai, mcp, diagnostics } =
    route.useLoaderData();
  const { section } = route.useSearch();
  const navigate = route.useNavigate();
  const recent = recentCount(diagnostics, new Date());
  const layout = useLayout();

  // Every place, grouped as both layouts show them: a desktop's menu down the left, a phone's one list.
  const at = (value: SettingsSectionId) => value;
  const groups: Place[] = [
    {
      label: "Library",
      sections: [
        {
          value: at("ingredients"),
          label: "Ingredients",
          wide: true,
          count: definitions.length,
          content:
            layout === "desktop" ? (
              <DefinitionsGrid
                definitions={definitions}
                usage={definitionUsage}
                packs={definitionPacks}
                links={definitionLinks}
                aisles={aisles}
                units={units}
                recipes={recipes}
              />
            ) : (
              <DefinitionsList
                definitions={definitions}
                usage={definitionUsage}
                packs={definitionPacks}
                links={definitionLinks}
                aisles={aisles}
                units={units}
                recipes={recipes}
              />
            ),
        },
        { value: at("units"), label: "Units", wide: true, count: units.length, content: <UnitsTab units={units} /> },
        { value: at("aisles"), label: "Aisles", count: aisles.length, content: <AislesTab aisles={aisles} /> },
        { value: at("tags"), label: "Tags", wide: true, count: tags.length, content: <TagsTab tags={tags} /> },
      ],
    },
    {
      label: "Cooking",
      sections: [
        {
          value: at("planner"),
          label: "Planner",
          content: <PlannerTab rules={planRules} recipes={recipes} autoPlan={autoPlan} />,
        },
      ],
    },
    {
      label: "Connections",
      sections: [
        // What Garnish asks, then what asks Garnish.
        { value: at("ai"), label: "AI model", content: <AiTab status={ai} /> },
        { value: at("mcp"), label: "Assistants", badge: mcp.connections.length > 0 ? mcp.connections.length : undefined, content: <McpTab status={mcp} /> },
      ],
    },
    {
      label: "App",
      sections: [
        { value: at("appearance"), label: "Appearance", content: <Appearance /> },
        { value: at("alerts"), label: "Alerts", content: <TimerAlerts /> },
        { value: at("backup"), label: "Backup", content: <BackupTab /> },
        // The count is the last week's problems, so a quiet row means nothing went wrong lately.
        { value: at("diagnostics"), label: "Diagnostics", badge: recent > 0 ? recent : undefined, content: <DiagnosticsTab events={diagnostics} /> },
      ],
    },
  ];

  // A desktop's menu switches the panel beside it, so a section replaces the card; a phone's list opens each as a screen of its own.
  if (layout === "desktop") {
    // The library's counts are the phone list's alone: the desktop menu badges what it always has.
    const menu = groups.map((group) => ({ ...group, sections: group.sections.map(({ count: _, ...rest }) => rest) }));
    return (
      <SettingsMenu
        groups={menu}
        footer={<Version />}
        value={section}
        onChange={(next) => navigate({ search: { section: next as SettingsSectionId }, replace: true })}
      />
    );
  }

  const open = section === undefined ? undefined : groups.flatMap((group) => group.sections).find((place) => place.value === section);
  if (open !== undefined) {
    return (
      <SettingsSectionScreen label={open.label} bare={open.value === "ingredients"}>
        {open.content}
      </SettingsSectionScreen>
    );
  }
  return (
    <SettingsList
      groups={groups.map((group) => ({
        label: group.label,
        rows: group.sections.map((place) => ({ value: place.value, label: place.label, count: place.count ?? place.badge })),
      }))}
      footer={<Version />}
    />
  );
}
