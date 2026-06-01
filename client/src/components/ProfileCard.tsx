import type { GitHubProfile } from '../types/github';
import { formatNumber } from '../utils/formatDate';

interface ProfileCardProps {
  profile: GitHubProfile;
}

export function ProfileCard({ profile }: ProfileCardProps) {
  const displayName = profile.name ?? profile.login;

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <img
          src={profile.avatarUrl}
          alt={`${displayName} avatar`}
          className="h-24 w-24 rounded-full border border-slate-700"
        />
        <div className="flex-1 text-center sm:text-left">
          <h2 className="text-2xl font-semibold text-white">{displayName}</h2>
          <a
            href={profile.htmlUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-sky-400 hover:underline"
          >
            @{profile.login}
          </a>
          {profile.bio && (
            <p className="mt-3 text-sm leading-relaxed text-slate-300">{profile.bio}</p>
          )}
          <dl className="mt-4 grid grid-cols-3 gap-3 text-center sm:text-left">
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">Followers</dt>
              <dd className="text-lg font-semibold">{formatNumber(profile.followers)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">Following</dt>
              <dd className="text-lg font-semibold">{formatNumber(profile.following)}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-slate-500">Public repos</dt>
              <dd className="text-lg font-semibold">{formatNumber(profile.publicRepos)}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
