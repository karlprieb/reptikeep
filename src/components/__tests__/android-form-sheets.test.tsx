import { fireEvent, render } from "@testing-library/react-native";
import { router } from "expo-router";
import type { ComponentType } from "react";

jest.mock("@/components/form-sheet", () =>
  jest.requireActual("@/components/form-sheet.android"),
);

const sheet = (file: string, name: string): ComponentType<SheetProps> =>
  jest.requireActual(`@/components/${file}.android`)[name];

type SheetProps = { animalId: string; animalName: string };

const SHEETS: [string, ComponentType<SheetProps>][] = [
  ["shed", sheet("add-shed-sheet", "AddShedSheet")],
  ["defecation", sheet("add-defecation-sheet", "AddDefecationSheet")],
  ["habitat", sheet("add-habitat-sheet", "AddHabitatSheet")],
  ["weight", sheet("add-weight-sheet", "AddWeightSheet")],
  ["medical", sheet("add-medical-sheet", "AddMedicalSheet")],
  ["feeding", sheet("add-feeding-sheet", "AddFeedingSheet")],
];

describe.each(SHEETS)("Android %s sheet", (_name, Sheet) => {
  it("renders the shared top bar and cancels back", async () => {
    const screen = await render(<Sheet animalId="a1" animalName="Willow" />);

    expect(screen.getByLabelText(/^Save,/)).toBeTruthy();

    await fireEvent.press(screen.getByLabelText(/^Cancel,/));
    expect(router.back).toHaveBeenCalledTimes(1);
  });
});
