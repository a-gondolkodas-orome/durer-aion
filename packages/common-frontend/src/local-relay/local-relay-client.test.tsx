// @vitest-environment jsdom
import { matchStorageKey } from "../client/utils/storage-keys";
import { localRelayClient } from "./local-relay-client";

const { RelayWrapper, Client, localWithBots } = vi.hoisted(() => ({ RelayWrapper: vi.fn(), Client: vi.fn(), localWithBots: vi.fn() }));

// What is under test is what the client is built with, not a boardgame.io
// client around it.
vi.mock("game", async (importOriginal) => ({ ...await importOriginal<typeof import("game")>(), RelayWrapper }));
vi.mock("boardgame.io/react", () => ({ Client }));
vi.mock("../common/local-with-bots", () => ({ localWithBots }));

// The wrapper's report callback defaults to a no-op, so a host whose callback
// stops reaching it still builds, lints, typechecks and plays — and records 0
// for every run.
test("builds the game with the host's report callback and duration", () => {
  const onReport = vi.fn();

  localRelayClient({ gameName: "relay_set", board: () => null, judge: () => [[true], "endGame"], durationMinutes: 25, onReport });

  expect(RelayWrapper).toHaveBeenCalledExactlyOnceWith(onReport, { durationMinutes: 25 });
});

test("saves the match under the game name, the judge playing the second seat", () => {
  localRelayClient({ gameName: "relay_set", board: () => null, judge: () => [[true], "endGame"], onReport: vi.fn() });

  expect(localWithBots).toHaveBeenCalledExactlyOnceWith({
    bots: { '1': expect.any(Function) as unknown },
    storageKey: matchStorageKey("relay_set"),
  });
  expect(Client).toHaveBeenCalledWith(expect.objectContaining({ numPlayers: 2 }));
});
