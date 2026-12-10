import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/components/dashboard/DashboardProducaoUM", () => ({ default: () => <div /> }));
vi.mock("@/components/painel/Estrada", () => ({ Estrada: () => null }));
vi.mock("@/lib/gestao", () => ({ useGestao: () => ({ data: undefined, isError: false, dataUpdatedAt: 0 }) }));
import Tv from "./tv";

afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("TV rotation", () => {
  it("changes every 15 seconds in order: light dashboard, maintenance, stopped, light dashboard", () => {
    vi.useFakeTimers();
    const { container } = render(<Tv />);
    const screen = () => container.querySelector("[data-tv-screen]")?.getAttribute("data-tv-screen");
    expect(screen()).toBe("0");
    act(() => { vi.advanceTimersByTime(14999); });
    expect(screen()).toBe("0");
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen()).toBe("1");
    act(() => { vi.advanceTimersByTime(15000); });
    expect(screen()).toBe("2");
    act(() => { vi.advanceTimersByTime(15000); });
    expect(screen()).toBe("0");
  });
  it("cancels the rotation timer when TV is closed", () => {
    vi.useFakeTimers();
    const { unmount } = render(<Tv />);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
