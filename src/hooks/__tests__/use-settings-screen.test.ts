import { act, renderHook } from "@testing-library/react-native";

import { useSettingsScreen } from "@/hooks/use-settings-screen";
import { defaults$ } from "@/state/logging-defaults";
import { reminders$ } from "@/state/reminders";
import { settings$ } from "@/state/settings";

beforeEach(() => {
  defaults$.weightUnit.set("g");
  settings$.language.set("system");
  reminders$.assign({ hour: 9, minute: 0 });
});

describe("useSettingsScreen", () => {
  it("labels the defaults and language with ready strings", async () => {
    const { result } = await renderHook(() => useSettingsScreen());
    const { weightUnit } = result.current.defaults;

    expect(weightUnit.summary).toBe(weightUnit.describe("g"));
    expect(weightUnit.rows.map((row) => row.value)).toEqual(["g", "kg", "lb"]);
    expect(weightUnit.rows.find((row) => row.selected)?.value).toBe("g");
    expect(result.current.languageRows.map((row) => row.value)).toEqual([
      "system",
      "en",
      "pt-BR",
    ]);
    expect(result.current.languageLabel).toBe(
      result.current.languageRows[0].label,
    );
    expect(result.current.water.frequencyRows.length).toBeGreaterThan(0);
    expect(result.current.water.frequencyLabel).toBe(
      result.current.water.frequencyRows.find((row) => row.selected)?.label,
    );
  });

  it("writes defaults and the reminder time", async () => {
    const { result } = await renderHook(() => useSettingsScreen());

    await act(async () => result.current.defaults.weightUnit.onChange("kg"));
    await act(async () =>
      result.current.defaults.weightUnit.onChange(undefined),
    );
    expect(defaults$.weightUnit.peek()).toBe("kg");

    await act(async () =>
      result.current.setReminderTime(new Date(2026, 0, 1, 18, 30)),
    );
    expect(reminders$.hour.peek()).toBe(18);
    expect(reminders$.minute.peek()).toBe(30);
    expect(result.current.reminderDate.getHours()).toBe(18);
  });

  it("hides the exact-alarm row off Android", async () => {
    const { result } = await renderHook(() => useSettingsScreen());

    expect(result.current.exactAlarm).toBeUndefined();
  });
});
