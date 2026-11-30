import { render } from "@testing-library/react-native";
import { Animated } from "react-native";

import { FormSheetTopBar } from "@/components/form-sheet.android";

function renderBar(props: { namespace: string; animalName?: string }) {
  return render(
    <FormSheetTopBar
      {...props}
      saveLabel={props.namespace === "timeline.range" ? "Apply" : undefined}
      saveDisabled={false}
      onCancel={jest.fn()}
      onSave={jest.fn()}
      lifted={new Animated.Value(0)}
      insetsTop={0}
      iconSize={24}
    />,
  );
}

describe("FormSheetTopBar", () => {
  it("names the animal in the Save description", async () => {
    const screen = await renderBar({
      namespace: "shedForm",
      animalName: "Willow",
    });

    expect(
      screen.getByLabelText("Save, Adds this shed to Willow's history"),
    ).toBeTruthy();
  });

  it("reads a real hint for the date range sheet", async () => {
    const screen = await renderBar({ namespace: "timeline.range" });

    expect(
      screen.getByLabelText("Apply, Applies this date range to the history"),
    ).toBeTruthy();
  });
});
