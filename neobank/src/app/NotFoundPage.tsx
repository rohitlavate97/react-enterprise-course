import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { PageHeading } from '@/shared/ui/PageHeading';

export function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-4">
      <PageHeading title={t('notFound.title')} />
      <p>{t('notFound.body')}</p>
      <Link to="/" className="font-medium text-accent underline">
        {t('notFound.back')}
      </Link>
    </div>
  );
}
