import { PageHero } from '../ui';

export function NotFound() {
  return (
    <PageHero eyebrow="Error 404" title={<>Lost in <span className="grad">orbit.</span></>} lead="This page does not exist.">
      <a className="btn" href="/">Back to home</a>
    </PageHero>
  );
}
