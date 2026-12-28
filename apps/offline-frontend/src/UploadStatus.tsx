import { useSnackbar } from "notistack";
import { useEffect, useSyncExternalStore } from "react";
import { useTranslation } from "react-i18next";
import { subscribeUploads, uploadsStuck } from "./upload-queue";

/// Says that uploads are waiting, for as long as they fail. Play goes on.
export function UploadStatus() {
  const { t } = useTranslation();
  const { enqueueSnackbar, closeSnackbar } = useSnackbar();
  const stuck = useSyncExternalStore(subscribeUploads, uploadsStuck);
  useEffect(() => {
    if (!stuck) return;
    const key = enqueueSnackbar(t("general.warning.uploadsWaiting"), { variant: "warning", persist: true });
    return () => closeSnackbar(key);
  }, [stuck, enqueueSnackbar, closeSnackbar, t]);
  return null;
}
