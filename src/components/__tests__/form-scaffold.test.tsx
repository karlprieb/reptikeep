import { fireEvent, render } from "@testing-library/react-native";
import { Text } from "react-native";

import { FormScaffold } from "@/components/form-sheet.android";

const mockBack = jest.fn();
jest.mock("expo-router", () => ({ router: { back: () => mockBack() } }));

describe("FormScaffold", () => {
  it("renders children, the footer and the top bar", async () => {
    const screen = await render(
      <FormScaffold
        topBar={{
          namespace: "shedForm",
          saveDisabled: false,
          onSave: jest.fn(),
        }}
        footer={<Text>footer</Text>}
      >
        <Text>body</Text>
      </FormScaffold>,
    );

    expect(screen.getByText("body")).toBeTruthy();
    expect(screen.getByText("footer")).toBeTruthy();
    expect(screen.getByLabelText(/^Save,/)).toBeTruthy();
  });

  it("cancels with router.back by default", async () => {
    const screen = await render(
      <FormScaffold
        topBar={{
          namespace: "shedForm",
          saveDisabled: false,
          onSave: jest.fn(),
        }}
      >
        <Text>body</Text>
      </FormScaffold>,
    );

    await fireEvent.press(screen.getByLabelText(/^Cancel,/));
    expect(mockBack).toHaveBeenCalled();
  });

  it("uses a custom onCancel when given", async () => {
    const onCancel = jest.fn();
    const screen = await render(
      <FormScaffold
        topBar={{
          namespace: "shedForm",
          saveDisabled: false,
          onSave: jest.fn(),
          onCancel,
        }}
      >
        <Text>body</Text>
      </FormScaffold>,
    );

    await fireEvent.press(screen.getByLabelText(/^Cancel,/));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(mockBack).not.toHaveBeenCalled();
  });

  it("does not save while saveDisabled", async () => {
    const onSave = jest.fn();
    const screen = await render(
      <FormScaffold
        topBar={{ namespace: "shedForm", saveDisabled: true, onSave }}
      >
        <Text>body</Text>
      </FormScaffold>,
    );

    await fireEvent.press(screen.getByLabelText(/^Save,/));
    expect(onSave).not.toHaveBeenCalled();
  });

  it("renders without keyboard avoidance and with an overlay", async () => {
    const screen = await render(
      <FormScaffold
        keyboardAvoiding={false}
        onContentLayout={jest.fn()}
        composeOverlay={<Text>overlay</Text>}
        topBar={{
          namespace: "shedForm",
          saveDisabled: false,
          onSave: jest.fn(),
        }}
      >
        <Text>body</Text>
      </FormScaffold>,
    );

    expect(screen.getByText("body")).toBeTruthy();
    expect(screen.getByText("overlay")).toBeTruthy();
  });
});
