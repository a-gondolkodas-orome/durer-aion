import { backupLogin, backupUpload } from "./backup-endpoint";

const team = { teamId: "team-1", teamName: "Csapat", competitionId: "c", token: "signed" };
const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const refusal = (status: number, body: object) => () => Promise.resolve(Response.json(body, { status }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubEnv("VITE_BACKUP_LOGIN_URL", "https://login.example");
  vi.stubEnv("VITE_BACKUP_UPLOAD_URL", "https://upload.example");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockReset();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("backupLogin", () => {
  // When a round opens, most teams' first try is turned away: AWS answers a
  // throttled call itself, and the browser may show the page only a failure.
  test("tries again when it is turned away, or no answer comes", async () => {
    fetchMock
      .mockImplementationOnce(refusal(429, { Reason: "ReservedFunctionConcurrentInvocationLimitExceeded" }))
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockImplementationOnce(() => Promise.resolve(Response.json(team)));

    const login = backupLogin("123-4567-890");
    await vi.runAllTimersAsync();

    await expect(login).resolves.toEqual(team);
    expect(fetchMock.mock.calls[0]).toMatchObject(["https://login.example", { method: "POST", body: '{"code":"123-4567-890"}' }]);
  });

  test("gives up within its deadline, saying the server cannot be reached", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
    const start = Date.now();

    const login = expect(backupLogin("123-4567-890")).rejects.toThrow("login.error.unreachable");
    await vi.runAllTimersAsync();

    await login;
    expect(Date.now() - start).toBeLessThanOrEqual(12_000);
  });

  test.each([
    [401, { error: "WRONG_CODE" }, { i18nKey: "login.error.wrongid" }],
    [403, { error: "ROUND_CLOSED" }, { i18nKey: "login.error.roundClosed" }],
    [429, { error: "RATE_LIMITED", retryAfter: 61 }, { i18nKey: "login.error.rateLimited", params: { minutes: 2 } }],
  ])("asks once when the answer is %i %o", async (status, body, error) => {
    fetchMock.mockImplementation(refusal(status, body));

    await expect(backupLogin("123-4567-890")).rejects.toMatchObject(error);

    expect(fetchMock).toHaveBeenCalledOnce();
  });
});

test.each([
  [201, "sent"], [409, "sent"], [401, "bad-token"], [400, "refused"], [413, "refused"], [429, "retry"], [500, "retry"],
])("an upload answered %i is %s", async (status, outcome) => {
  fetchMock.mockImplementation(refusal(status, {}));

  expect(await backupUpload({ token: "signed", name: "n", content: "c" })).toBe(outcome);
});
