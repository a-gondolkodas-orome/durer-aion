import { useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

// The long form address: the forms.gle short link drops the query string on its
// redirect, and with it the prefilled answers.
const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdyfds4P9IjaZFpNx4Coxx7XO-YVKBLzd8XPbEQn00C4pwqnA/viewform';
// The form's "page" question, a short answer this link fills in.
const PAGE_ENTRY = 'entry.323581627';

export const bugReportUrl = (pageUrl: string) => {
  const url = new URL(FORM_URL);
  url.searchParams.set('usp', 'pp_url');
  url.searchParams.set(PAGE_ENTRY, pageUrl);
  return url.toString();
};

// The page as a link that reopens it: the game, its `?variant=` and `?lang=`
// all live in the hash route, which the router's location carries.
const usePageUrl = () => {
  const { pathname, search } = useLocation();
  return `${window.location.origin}${window.location.pathname}#${pathname}${search}`;
};

export const BugReportLink = () => {
  const { t } = useTranslation('factory');
  return (
    <a href={bugReportUrl(usePageUrl())} target="_blank" rel="noreferrer" className="primary-link">
      {t('bugReport')}
    </a>
  );
};
