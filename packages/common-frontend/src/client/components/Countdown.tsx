import { PropsWithoutRef, useEffect, useState } from "react";
import ReportIcon from '@mui/icons-material/Report';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { IconButton, Tooltip } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useServerClock } from "../hooks/server-clock";

const CLOCK_WARNING_MS = 5000;

/// What is left of a match that ends at `end`, by the server's clock as the
/// page measured it, recomputed once a second. The server decides whether a
/// move is late either way. The local apps have no offset: their match runs in
/// the browser, by its clock.
export function useMsRemaining(end: string): number {
    const offsetMs = useServerClock()?.offsetMs ?? 0;
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        const handle = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(handle);
    }, []);
    return new Date(end).getTime() - (now + offsetMs);
}

/// The clock itself, with a warning beside it when the browser's clock is far
/// enough off the server's that a team reading the computer's own time would
/// be misled.
export function Countdown(props: PropsWithoutRef<{ msRemaining: number }>) {
    const { t } = useTranslation();
    const offset = useServerClock()?.offsetMs ?? 0;
    return (<><span className="fs-3 mb-3"><code className="mb-2">
        {formatCountdown(props.msRemaining)}
    </code></span>
    {Math.abs(offset) > CLOCK_WARNING_MS && <Tooltip title={t('general.warning.timeNotMatch')}><ReportIcon color="warning"/></Tooltip>}</>);
}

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
