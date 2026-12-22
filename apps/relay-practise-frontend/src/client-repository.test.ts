// @vitest-environment jsdom
import { clientRepository } from "./client-repository";

// Edition 11's final, category C+: a listed set, which the events name by its parts.
const CP11 = "ggzlsmnq3h--11-final-c-plus";

let track: ReturnType<typeof vi.fn>;

beforeEach(() => {
  localStorage.clear();
  track = vi.fn();
  window.umami = { track: track as NonNullable<Window["umami"]>["track"] };
});

afterEach(() => {
  delete window.umami;
});

test("counts a round's start and finish in umami, naming the round by its parts", async () => {
  await clientRepository.joinWithCode(CP11);
  await clientRepository.startRelay();
  clientRepository.handleGameReport({ component: "relay", phase: "end", G: { points: 17 } });

  expect(track.mock.calls).toStrictEqual([
    ["relay-started", { year: "11", round: "final", category: "C+" }],
    ["relay-finished", { year: "11", round: "final", category: "C+", points: 17 }],
  ]);
});
