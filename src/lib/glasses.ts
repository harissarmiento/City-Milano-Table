import {
  AudioInputSource,
  CreateStartUpPageContainer,
  OsEventTypeList,
  RebuildPageContainer,
  StartUpPageCreateResult,
  TextContainerProperty,
  TextContainerUpgrade,
  waitForEvenAppBridge,
  type EvenAppBridge,
  type EvenHubEvent,
} from "@evenrealities/even_hub_sdk";
import { HUD_BOX, type HudLayout } from "./hud";
import type { Gesture } from "./types";

type Handlers = {
  onGesture: (gesture: Gesture) => void;
  onBattery: (level: number | null) => void;
  onConnection: (connected: boolean) => void;
  getLayout: () => HudLayout;
};

let bridge: EvenAppBridge | null = null;
let created = false;
let last: HudLayout | null = null;
let lastGestureAt = 0;

function page(layout: HudLayout) {
  const focusLeft = layout.focus === "tables";
  const box = (pane: "left" | "right", content: string, capture: boolean) => {
    const spec = HUD_BOX[pane];
    const focused = (pane === "left" && focusLeft) || (pane === "right" && !focusLeft);
    return new TextContainerProperty({
      xPosition: spec.x,
      yPosition: spec.y,
      width: spec.w,
      height: spec.h,
      borderWidth: focused ? 2 : 1,
      borderColor: focused ? 15 : 8,
      paddingLength: spec.pad,
      containerID: pane === "left" ? 2 : 3,
      containerName: pane === "left" ? "tables" : "order",
      content,
      isEventCapture: capture ? 1 : 0,
      zOrderIndex: pane === "left" ? 2 : 3,
    });
  };
  return {
    containerTotalNum: 3,
    textObject: [
      new TextContainerProperty({
        xPosition: HUD_BOX.status.x,
        yPosition: HUD_BOX.status.y,
        width: HUD_BOX.status.w,
        height: HUD_BOX.status.h,
        borderWidth: 0,
        borderColor: 0,
        paddingLength: 0,
        containerID: 1,
        containerName: "status",
        content: layout.status,
        isEventCapture: 0,
        zOrderIndex: 1,
      }),
      box("left", layout.tables, focusLeft),
      box("right", layout.order, !focusLeft),
    ],
  };
}

function gestureFrom(event: EvenHubEvent): Gesture | null {
  const textType = event.textEvent?.eventType;
  const sysType = event.sysEvent ? (event.sysEvent.eventType ?? OsEventTypeList.CLICK_EVENT) : undefined;
  const type = textType ?? sysType;
  if (type === OsEventTypeList.SCROLL_TOP_EVENT) return "up";
  if (type === OsEventTypeList.SCROLL_BOTTOM_EVENT) return "down";
  if (type === OsEventTypeList.DOUBLE_CLICK_EVENT) return "double";
  if (type === OsEventTypeList.CLICK_EVENT && event.sysEvent) return "tap";
  return null;
}

async function upgrade(layout: HudLayout) {
  if (!bridge || !last) return;
  const jobs: Array<Promise<unknown>> = [];
  if (last.status !== layout.status) {
    jobs.push(bridge.textContainerUpgrade(new TextContainerUpgrade({ containerID: 1, containerName: "status", content: layout.status })));
  }
  if (last.tables !== layout.tables) {
    jobs.push(bridge.textContainerUpgrade(new TextContainerUpgrade({ containerID: 2, containerName: "tables", content: layout.tables })));
  }
  if (last.order !== layout.order) {
    jobs.push(bridge.textContainerUpgrade(new TextContainerUpgrade({ containerID: 3, containerName: "order", content: layout.order })));
  }
  await Promise.all(jobs);
  last = layout;
}

export async function pushHud(layout: HudLayout) {
  if (!bridge) return;
  if (!created || !last || last.focus !== layout.focus) {
    if (!created) {
      const result = await bridge.createStartUpPageContainer(new CreateStartUpPageContainer(page(layout)));
      created = result === StartUpPageCreateResult.success;
    } else {
      await bridge.rebuildPageContainer(new RebuildPageContainer(page(layout)));
    }
    last = layout;
    return;
  }
  await upgrade(layout);
}

export async function setGlassesMic(open: boolean) {
  if (!bridge) return false;
  return bridge.audioControl(open, open ? AudioInputSource.Phone : undefined);
}

export function connectGlasses(handlers: Handlers): () => void {
  let dead = false;
  const unsubs: Array<() => void> = [];
  void waitForEvenAppBridge().then(async (ready) => {
    if (dead) return;
    bridge = ready;
    handlers.onConnection(true);
    unsubs.push(
      ready.onDeviceStatusChanged((status) => {
        handlers.onBattery(typeof status.batteryLevel === "number" ? status.batteryLevel : null);
      }),
    );
    unsubs.push(
      ready.onEvenHubEvent((event) => {
        const gesture = gestureFrom(event);
        if (!gesture) return;
        const now = Date.now();
        if (now - lastGestureAt < 90) return;
        lastGestureAt = now;
        handlers.onGesture(gesture);
      }),
    );
    try {
      const info = await ready.getDeviceInfo();
      if (typeof info?.status?.batteryLevel === "number") handlers.onBattery(info.status.batteryLevel);
    } catch {
      /* preview keeps running without a paired headset */
    }
    if (!dead) await pushHud(handlers.getLayout());
  });
  return () => {
    dead = true;
    unsubs.forEach((unsubscribe) => unsubscribe());
    if (bridge) void bridge.audioControl(false).catch(() => undefined);
  };
}
