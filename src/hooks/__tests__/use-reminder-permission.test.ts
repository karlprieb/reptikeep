import { act, renderHook, waitFor } from "@testing-library/react-native";
import * as Notifications from "expo-notifications";
import { Linking } from "react-native";

import { useReminderPermission } from "@/hooks/use-reminder-permission";
import * as notificationsState from "@/state/notifications";

afterEach(() => jest.restoreAllMocks());

function permissionStatus(granted: boolean, canAskAgain: boolean) {
  jest
    .spyOn(Notifications, "getPermissionsAsync")
    .mockResolvedValue({ granted, canAskAgain } as never);
}

describe("useReminderPermission", () => {
  it("hides the notice once granted", async () => {
    permissionStatus(true, true);
    const { result } = await renderHook(() => useReminderPermission());

    await waitFor(() => expect(result.current.permission).toBe("granted"));
    expect(result.current.notice.visible).toBe(false);
  });

  it("asks, then reschedules when the keeper grants", async () => {
    permissionStatus(false, true);
    jest
      .spyOn(Notifications, "requestPermissionsAsync")
      .mockResolvedValue({ granted: true, canAskAgain: true } as never);
    const reschedule = jest
      .spyOn(notificationsState, "rescheduleSoon")
      .mockImplementation(() => undefined);
    const { result } = await renderHook(() => useReminderPermission());

    await waitFor(() => expect(result.current.notice.visible).toBe(true));
    expect(result.current.notice.blocked).toBe(false);
    expect(result.current.notice.label).toBe("Turn on notifications");

    await act(async () => result.current.notice.onPress());

    await waitFor(() => expect(result.current.notice.visible).toBe(false));
    expect(reschedule).toHaveBeenCalled();
  });

  it("sends a blocked keeper to Settings", async () => {
    permissionStatus(false, false);
    const openSettings = jest
      .spyOn(Linking, "openSettings")
      .mockResolvedValue(undefined);
    const { result } = await renderHook(() => useReminderPermission());

    await waitFor(() => expect(result.current.notice.blocked).toBe(true));
    expect(result.current.notice.label).toBe("Open Settings");

    await act(async () => result.current.notice.onPress());

    expect(openSettings).toHaveBeenCalled();
    expect(Notifications.requestPermissionsAsync).not.toHaveBeenCalled();
  });
});
