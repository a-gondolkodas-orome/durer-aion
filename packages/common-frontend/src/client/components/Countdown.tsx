import { PropsWithoutRef, useContext, useEffect, useEffectEvent, useRef, useState } from "react";
import ReportIcon from '@mui/icons-material/Report';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { IconButton, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { currentTeamState, setTeamState, useTeamStateValue } from "../hooks/team-state-store";
import { ClientRepoContext } from "../client-repo-context";
import type { TeamModelDto } from "../dto/TeamStateDto";

/// Both of the browser's clocks, read at the same moment: the wall clock, and
/// the monotonic one, which nothing sets while the page is open.
function readClocks() {
    return { wall: Date.now(), monotonic: performance.now() };
}

/// The server's time as this page knows it, re-read once a second, and how
/// far the browser's own clock is from it. Online it runs on the monotonic
/// clock from the offset `/team/me` measured, so a time sync after the page
/// loaded does not move it. The local apps have no offset: their match runs in
/// the browser, by its clock.
function useServerTime() {
    const team = useTeamStateValue();
    const [clocks, setClocks] = useState(readClocks);
    useEffect(() => {
        const handle = setInterval(() => { setClocks(readClocks()); }, 1000);
        return () => clearInterval(handle);
    }, []);
    const nowMs = team?.monotonicOffsetMs === undefined
        ? clocks.wall + (team?.clockOffsetMs ?? 0)
        : clocks.monotonic + team.monotonicOffsetMs;
    return { team, clocks, nowMs, browserOffMs: nowMs - clocks.wall };
}

/// How old a measurement may be and still decide that the time is up. Past
/// the end by an older one, the page measures again first: the monotonic
/// clock may have stood still while the computer slept.
const MEASUREMENT_FRESH_MS = 60 * 1000;
/// How often a failed measurement is tried again while the clock waits on it.
const REMEASURE_RETRY_MS = 5000;
/// How far the browser's two clocks may move apart before the page measures
/// again. Either moved: the wall clock was set, or the monotonic one stood
/// still while the computer slept, and only the server can say which.
const CLOCK_JUMP_MS = 5000;

/// Asks `/team/me` for the server's time again and takes its clock fields
/// alone: the rest of the team state is the pages' to refresh, and a clock
/// measurement must not move the team to another page.
async function remeasure(repo: { getTeamState(): Promise<TeamModelDto | null> }) {
    const fresh = await repo.getTeamState();
    const current = currentTeamState();
    if (!current) {
        return;
    }
    if (fresh?.monotonicOffsetMs !== undefined) {
        setTeamState({
            ...current,
            clockOffsetMs: fresh.clockOffsetMs,
            monotonicOffsetMs: fresh.monotonicOffsetMs,
            clockMeasuredAt: fresh.clockMeasuredAt,
        });
        return;
    }
    // A session gone gives nothing to measure against, now or later, so the
    // monotonic reading stands, and the wall clock's offset is taken from it:
    // otherwise the clocks would count as apart, and be measured again, for
    // as long as the page is open.
    const clocks = readClocks();
    setTeamState({
        ...current,
        clockOffsetMs: current.monotonicOffsetMs === undefined
            ? current.clockOffsetMs
            : current.monotonicOffsetMs + clocks.monotonic - clocks.wall,
        clockMeasuredAt: clocks.monotonic,
    });
}

/// What is left of a match that ends at `end`, by the server's clock,
/// recomputed once a second. Read off `G.end` alone, so an organiser's "add
/// minutes" shows at once, and a board loaded on the bot's or the judge's turn
/// is as right as one loaded on the team's.
///
/// Online, the page measures the server's time again when it becomes visible,
/// and before it lets the count pass zero: until a fresh measurement agrees
/// that the time is up, it holds at zero, which no board reads as the end.
/// With the connection down it holds until the connection is back; the server
/// decides whether a move is late either way.
export function useMsRemaining(end: string): number {
    const { team, clocks, nowMs } = useServerTime();
    const repo = useContext(ClientRepoContext);
    const measuredAt = team?.clockMeasuredAt;
    const inFlight = useRef(false);
    const lastAttempt = useRef(-Infinity);
    const measure = useEffectEvent((force: boolean) => {
        if (repo === null || measuredAt === undefined || inFlight.current) {
            return;
        }
        const at = performance.now();
        if (!force && at - lastAttempt.current < REMEASURE_RETRY_MS) {
            return;
        }
        inFlight.current = true;
        lastAttempt.current = at;
        remeasure(repo)
            .catch((e: unknown) => { console.warn("could not measure the server's time", e); })
            .finally(() => { inFlight.current = false; });
    });
    useEffect(() => {
        const onVisible = () => {
            if (document.visibilityState === 'visible') {
                measure(true);
            }
        };
        document.addEventListener('visibilitychange', onVisible);
        return () => document.removeEventListener('visibilitychange', onVisible);
    }, []);
    // The wall clock less the monotonic one, now and as measured.
    const drifted = team?.monotonicOffsetMs !== undefined && team.clockOffsetMs !== undefined
        && Math.abs(clocks.wall - clocks.monotonic - (team.monotonicOffsetMs - team.clockOffsetMs)) > CLOCK_JUMP_MS;
    const endMs = new Date(end).getTime();
    // Until a measurement says which clock moved, the lesser of the two
    // counts, and no reading is fresh: the clock neither shows time the team
    // does not have, after the monotonic clock stood still in a sleep, nor
    // passes zero on a wall clock set forward. A page with nothing to measure
    // with keeps the monotonic count.
    const measurable = repo !== null && measuredAt !== undefined;
    const msRemaining = drifted && measurable
        ? Math.min(endMs - nowMs, endMs - (clocks.wall + (team?.clockOffsetMs ?? 0)))
        : endMs - nowMs;
    const fresh = !drifted && measuredAt !== undefined && clocks.monotonic - measuredAt <= MEASUREMENT_FRESH_MS;
    // The end a fresh measurement has agreed is past: from then on the
    // measurement ageing does not hold the clock at zero again.
    const [confirmedEnd, setConfirmedEnd] = useState<string | null>(null);
    if (msRemaining <= 0 && fresh && confirmedEnd !== end) {
        setConfirmedEnd(end);
    }
    const unconfirmed = measurable && msRemaining <= 0 && !fresh && confirmedEnd !== end;
    useEffect(() => {
        if (unconfirmed || drifted) {
            measure(false);
        }
    }, [unconfirmed, drifted, clocks]);
    return unconfirmed ? 0 : msRemaining;
}

/// The clock itself, with a warning beside it when the browser's clock is far
/// enough off the server's that a team reading the computer's own time would
/// be misled.
export function Countdown(props: PropsWithoutRef<{ msRemaining: number }>) {
    const { t } = useTranslation();
    const { browserOffMs } = useServerTime();
    return (<><span className="fs-3 mb-3"><code className="mb-2">
        {formatCountdown(props.msRemaining)}
    </code></span>
    {Math.abs(browserOffMs) > CLOCK_WARNING_MS && <Tooltip title={t('general.warning.timeNotMatch')}><ReportIcon color="warning"/></Tooltip>}</>);
}

const CLOCK_WARNING_MS = 5000;

/// The dry run's note that its clock is only the browser's, behind an icon
/// beside the clock: in full it would take more of the screen than the clock.
/// A tap keeps it open long enough to read its two sentences.
export function OfflineClockNote() {
    const { t } = useTranslation();
    return <Tooltip title={t('general.warning.timeNotReal')} enterTouchDelay={0} leaveTouchDelay={10000} arrow>
        <IconButton size="small" color="inherit" aria-label={t('general.warning.timeNotReal')} sx={{ padding: '2px' }}>
            <InfoOutlinedIcon fontSize="small" />
        </IconButton>
    </Tooltip>;
}

/// What a clock reads once its match is over: the countdown itself would read
/// XX:XX:XX from ten seconds past the end.
export const ENDED_CLOCK = <code>00:00:00</code>;

function formatCountdown(msRemaining: number) {
    // The zero holds through the games' 10 s grace for late answers, until the
    // time is shown as over: the server decides whether a move is late.
    if (msRemaining <= 0 && msRemaining > -10000) {
        return "00:00:00";
    }
    if (msRemaining <= -10000) {
        return "XX:XX:XX";
    }
    return `${Math.floor(msRemaining / 3600 / 1000).toString().padStart(2, '0')
        }:${(Math.floor(msRemaining / 60 / 1000) % 60).toString().padStart(2, '0')
        }:${Math.floor(msRemaining / 1000 % 60).toString().slice(0, 2).padStart(2, '0')
        }`;
}
